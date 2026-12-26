import { describe, expect, it, vi } from "vitest";
import interstate from "./fixtures/fmcsa-carrier-interstate.json";
import { fetchCarrier, parseCarrier } from "../fmcsa";
import {
  carrierToSignupCompany,
  cleanSignupCompany,
  emptySignupCompany,
  extractMcNumber,
  finishPendingCompany,
  NOT_FOUND_MESSAGE,
  readPendingCompany,
  toSignupLookupResponse,
  UNAVAILABLE_MESSAGE,
  validateSignupCompany,
  type PendingCompanyClient,
  type SignupCompany,
} from "../signup-company";
import { clientIp, createRateLimiter } from "../rate-limit";

const company: SignupCompany = {
  usdot_number: "1234567",
  name: "FAST LANE TRUCKING LLC",
  mc_number: "MC-111222",
  address: "100 MAIN ST",
  city: "KENT",
  state: "WA",
  zip_code: "98030",
  phone: "2535550100",
  source: "fmcsa",
};

describe("carrierToSignupCompany", () => {
  it("fills company fields from an FMCSA record, phone and MC from the raw record", () => {
    const raw = {
      carrier: {
        ...(interstate as any).content.carrier,
        phyPhone: "2535550100",
        mcMxFfNumbers: [{ prefix: "MC", number: "111222" }],
      },
    };
    const carrier = parseCarrier({ content: raw }, "1234567")!;
    expect(carrierToSignupCompany(carrier, raw)).toEqual(company);
  });

  it("leaves phone and MC empty when FMCSA does not return them", () => {
    const carrier = parseCarrier(interstate, "1234567")!;
    const c = carrierToSignupCompany(carrier, (interstate as any).content);
    expect(c.phone).toBe("");
    expect(c.mc_number).toBe("");
    expect(c.name).toBe("FAST LANE TRUCKING LLC");
  });
});

describe("extractMcNumber", () => {
  it("handles string, array and missing forms", () => {
    expect(extractMcNumber("MC-5")).toBe("MC-5");
    expect(extractMcNumber([{ prefix: "MX", number: "1" }, { prefix: "MC", number: "42" }])).toBe("MC-42");
    expect(extractMcNumber([{ prefix: "FF", number: "1" }])).toBe("");
    expect(extractMcNumber(null)).toBe("");
  });
});

describe("toSignupLookupResponse", () => {
  const okFetch = (status: number, body: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it("found: returns company and fleet counts", async () => {
    const r = toSignupLookupResponse(await fetchCarrier("1234567", "k", { fetchImpl: okFetch(200, interstate) }));
    expect(r.found).toBe(true);
    if (r.found) {
      expect(r.company.name).toBe("FAST LANE TRUCKING LLC");
      expect(r.company.source).toBe("fmcsa");
      expect(r.fleet).toEqual({ powerUnits: 5, drivers: 4 });
    }
  });

  it("not found: plain message, falls back to manual", async () => {
    const r = toSignupLookupResponse(await fetchCarrier("9999999", "k", { fetchImpl: okFetch(200, { content: null }) }));
    expect(r).toEqual({ found: false, reason: "not_found", message: NOT_FOUND_MESSAGE });
  });

  it("rejected FMCSA key is 'unavailable', never 'your number is wrong'", async () => {
    const r = toSignupLookupResponse(
      await fetchCarrier("1234567", "bad", { fetchImpl: okFetch(404, { content: "Webkey not found" }) }),
    );
    expect(r).toEqual({ found: false, reason: "unavailable", message: UNAVAILABLE_MESSAGE });
  });

  it("timeouts and HTTP errors are 'unavailable'", () => {
    for (const reason of ["timeout", "network", "http_error", "bad_response", "bad_key"] as const) {
      expect(toSignupLookupResponse({ ok: false, reason })).toMatchObject({ found: false, reason: "unavailable" });
    }
  });
});

describe("validateSignupCompany / cleanSignupCompany", () => {
  it("requires a 1-8 digit USDOT and a company name", () => {
    expect(validateSignupCompany(company)).toBeNull();
    expect(validateSignupCompany({ ...company, usdot_number: "" })).toMatch(/USDOT/);
    expect(validateSignupCompany({ ...company, usdot_number: "123456789" })).toMatch(/USDOT/);
    expect(validateSignupCompany({ ...company, name: " " })).toMatch(/name/);
    expect(validateSignupCompany({ ...company, state: "Wash" })).toMatch(/State/);
    expect(validateSignupCompany({ ...emptySignupCompany("12"), name: "Ab" })).toBeNull();
  });

  it("trims and upper-cases state", () => {
    expect(cleanSignupCompany({ ...company, name: "  X Co ", state: "wa " })).toMatchObject({ name: "X Co", state: "WA" });
  });
});

describe("readPendingCompany", () => {
  it("reads a valid pending company and rejects bad ones", () => {
    expect(readPendingCompany({ pending_company: company })).toEqual(company);
    expect(readPendingCompany({ pending_company: { ...company, usdot_number: "abc" } })).toBeNull();
    expect(readPendingCompany({ pending_company: null })).toBeNull();
    expect(readPendingCompany({})).toBeNull();
    expect(readPendingCompany(null)).toBeNull();
  });
});

function fakeClient(rpcError: { message?: string; code?: string } | null = null) {
  const rpc = vi.fn(async () => ({ data: rpcError ? null : { id: "c1" }, error: rpcError }));
  const updateUser = vi.fn(async () => ({ error: null }));
  const client = { rpc, auth: { updateUser } } as unknown as PendingCompanyClient;
  return { client, rpc, updateUser };
}

describe("finishPendingCompany", () => {
  it("creates the company from the confirmed signup data, without the source key, then clears it", async () => {
    const { client, rpc, updateUser } = fakeClient();
    const r = await finishPendingCompany(client, { profileCompanyId: null, metadata: { pending_company: company } });
    expect(r).toBe("created");
    const { source: _s, ...expected } = company;
    expect(rpc).toHaveBeenCalledWith("create_company", { company: expected });
    expect(updateUser).toHaveBeenCalledWith({ data: { pending_company: null } });
  });

  it("does nothing when there is no pending company", async () => {
    const { client, rpc } = fakeClient();
    expect(await finishPendingCompany(client, { profileCompanyId: null, metadata: {} })).toBe("none");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("never creates a second company for a linked profile", async () => {
    const { client, rpc, updateUser } = fakeClient();
    const r = await finishPendingCompany(client, { profileCompanyId: "c0", metadata: { pending_company: company } });
    expect(r).toBe("already_linked");
    expect(rpc).not.toHaveBeenCalled();
    expect(updateUser).toHaveBeenCalled();
  });

  it("treats 'already belong to a company' as linked", async () => {
    const { client } = fakeClient({ code: "23505", message: "You already belong to a company" });
    expect(await finishPendingCompany(client, { profileCompanyId: null, metadata: { pending_company: company } })).toBe(
      "already_linked",
    );
  });

  it("keeps the pending data when create_company fails, so it can retry", async () => {
    const { client, updateUser } = fakeClient({ code: "XX000", message: "boom" });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await finishPendingCompany(client, { profileCompanyId: null, metadata: { pending_company: company } })).toBe(
      "failed",
    );
    expect(updateUser).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("rate limiter", () => {
  it("allows the limit per window, then blocks until the window passes", () => {
    const rl = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(rl.hit("a", 0)).toBe(true);
    expect(rl.hit("a", 10)).toBe(true);
    expect(rl.hit("a", 20)).toBe(false);
    expect(rl.hit("b", 20)).toBe(true);
    expect(rl.hit("a", 1000)).toBe(true);
  });

  it("reads the first forwarded IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
