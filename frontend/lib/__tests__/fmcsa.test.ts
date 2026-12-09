import { describe, expect, it } from "vitest";
import interstate from "./fixtures/fmcsa-carrier-interstate.json";
import intrastate from "./fixtures/fmcsa-carrier-intrastate-inactive.json";
import {
  carrierToRow,
  fetchCarrier,
  fmcsaSnapshotIsFresh,
  isWebKeyError,
  mapWithConcurrency,
  normalizeFmcsaDate,
  normalizeUsdot,
  parseCarrier,
  rowToCarrier,
} from "../fmcsa";

const NOW = new Date("2026-12-09T12:00:00Z");

describe("parseCarrier", () => {
  it("parses an interstate carrier record", () => {
    const c = parseCarrier(interstate, "1234567")!;
    expect(c.usdot).toBe("1234567");
    expect(c.legalName).toBe("FAST LANE TRUCKING LLC");
    expect(c.dbaName).toBe("FAST LANE");
    expect(c.usdotStatus).toBe("active");
    expect(c.allowedToOperate).toBe(true);
    expect(c.commonAuthority).toBe("active");
    expect(c.contractAuthority).toBe("none");
    expect(c.brokerAuthority).toBe("none");
    expect(c.operation).toBe("interstate");
    expect(c.powerUnits).toBe(5);
    expect(c.drivers).toBe(4);
    expect(c.mcs150Date).toBe("2025-07-15");
    expect(c.mcs150MileageYear).toBe(2024);
    expect(c.mcs150Outdated).toBe(false);
    expect(c.address).toEqual({ street: "100 MAIN ST", city: "KENT", state: "WA", zip: "98030" });
  });

  it("parses the allowToOperate spelling, intrastate codes and MM/DD/YYYY dates", () => {
    const c = parseCarrier(intrastate, "7654321")!;
    expect(c.allowedToOperate).toBe(false);
    expect(c.usdotStatus).toBe("inactive");
    expect(c.commonAuthority).toBe("inactive");
    expect(c.operation).toBe("intrastate_non_hm");
    expect(c.mcs150Date).toBe("2021-03-01");
    expect(c.mcs150Outdated).toBeNull();
    expect(c.address.street).toBeNull();
  });

  it("returns null when FMCSA has no carrier", () => {
    expect(parseCarrier({ content: null }, "1")).toBeNull();
    expect(parseCarrier({}, "1")).toBeNull();
    expect(parseCarrier(null, "1")).toBeNull();
  });

  it("falls back to the operation description when no code is given", () => {
    const c = parseCarrier(
      { content: { carrier: { carrierOperation: { carrierOperationDesc: "Intrastate Only (HM)" } } } },
      "1",
    )!;
    expect(c.operation).toBe("intrastate_hm");
  });
});

describe("helpers", () => {
  it("normalizes dates", () => {
    expect(normalizeFmcsaDate("2025-07-15T00:00:00.000+0000")).toBe("2025-07-15");
    expect(normalizeFmcsaDate("3/1/2021")).toBe("2021-03-01");
    expect(normalizeFmcsaDate("not a date")).toBeNull();
    expect(normalizeFmcsaDate(null)).toBeNull();
  });

  it("normalizes USDOT numbers", () => {
    expect(normalizeUsdot(" 1234567 ")).toBe("1234567");
    expect(normalizeUsdot("USDOT 123")).toBe("123");
    expect(normalizeUsdot("")).toBeNull();
    expect(normalizeUsdot("123456789")).toBeNull();
    expect(normalizeUsdot(null)).toBeNull();
  });

  it("treats a snapshot under 7 days old as fresh", () => {
    expect(fmcsaSnapshotIsFresh("2026-12-03T12:00:01Z", NOW)).toBe(true);
    expect(fmcsaSnapshotIsFresh("2026-12-02T12:00:00Z", NOW)).toBe(false);
    expect(fmcsaSnapshotIsFresh(null, NOW)).toBe(false);
    expect(fmcsaSnapshotIsFresh("garbage", NOW)).toBe(false);
  });

  it("round-trips a carrier through a snapshot row", () => {
    const c = parseCarrier(interstate, "1234567")!;
    const row = carrierToRow("co", "1234567", c, interstate.content, NOW);
    expect(row.ok).toBe(true);
    expect(rowToCarrier(row)).toEqual(c);
    expect(rowToCarrier(carrierToRow("co", "1", null, null, NOW, "not_found"))).toBeNull();
  });

  it("limits concurrency and keeps order", async () => {
    let inFlight = 0;
    let peak = 0;
    const out = await mapWithConcurrency([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await new Promise((r) => setTimeout(r, 5));
      inFlight--;
      return n * 2;
    });
    expect(out).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(peak).toBeLessThanOrEqual(3);
  });
});

describe("fetchCarrier (no network: injected fetch)", () => {
  function fakeFetch(res: { status: number; body?: unknown; badJson?: boolean }) {
    const calls: string[] = [];
    const impl = (async (url: string) => {
      calls.push(String(url));
      return {
        ok: res.status >= 200 && res.status < 300,
        status: res.status,
        json: async () => {
          if (res.badJson) throw new Error("bad json");
          return res.body;
        },
      } as Response;
    }) as unknown as typeof fetch;
    return { impl, calls };
  }

  it("returns the parsed carrier and sends only the USDOT number and key", async () => {
    const { impl, calls } = fakeFetch({ status: 200, body: interstate });
    const r = await fetchCarrier("1234567", "KEY", { fetchImpl: impl });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.carrier.powerUnits).toBe(5);
    expect(calls).toEqual(["https://mobile.fmcsa.dot.gov/qc/services/carriers/1234567?webKey=KEY"]);
  });

  it("maps 404 and empty content to not_found", async () => {
    expect(await fetchCarrier("1", "K", { fetchImpl: fakeFetch({ status: 404 }).impl })).toEqual({ ok: false, reason: "not_found" });
    expect(await fetchCarrier("1", "K", { fetchImpl: fakeFetch({ status: 200, body: { content: null } }).impl })).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("maps FMCSA's 'Webkey not found' 404 to bad_key, not not_found", async () => {
    // Live FMCSA response for a rejected key, captured 2026-12-09.
    const rejected = fakeFetch({ status: 404, body: { content: "Webkey not found", retrievalDate: "2026-12-09T13:22:57.419+0000" } });
    expect(await fetchCarrier("3685562", "BAD", { fetchImpl: rejected.impl })).toEqual({
      ok: false,
      reason: "bad_key",
      detail: "Webkey not found",
    });
    const missing = fakeFetch({ status: 404, body: { content: "Must provide Webkey" } });
    expect(await fetchCarrier("1", "", { fetchImpl: missing.impl })).toMatchObject({ ok: false, reason: "bad_key" });
    expect(await fetchCarrier("1", "K", { fetchImpl: fakeFetch({ status: 401 }).impl })).toMatchObject({ ok: false, reason: "bad_key" });
  });

  it("isWebKeyError only matches FMCSA's key messages", () => {
    expect(isWebKeyError({ content: "Webkey not found" })).toBe(true);
    expect(isWebKeyError({ content: null })).toBe(false);
    expect(isWebKeyError({ content: { carrier: {} } })).toBe(false);
    expect(isWebKeyError(null)).toBe(false);
  });

  it("maps server errors and bad JSON without throwing", async () => {
    const r500 = await fetchCarrier("1", "K", { fetchImpl: fakeFetch({ status: 500 }).impl });
    expect(r500).toMatchObject({ ok: false, reason: "http_error" });
    const bad = await fetchCarrier("1", "K", { fetchImpl: fakeFetch({ status: 200, badJson: true }).impl });
    expect(bad).toMatchObject({ ok: false, reason: "bad_response" });
  });

  it("times out", async () => {
    const hang = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      })) as unknown as typeof fetch;
    const r = await fetchCarrier("1", "K", { fetchImpl: hang, timeoutMs: 10 });
    expect(r).toEqual({ ok: false, reason: "timeout" });
  });

  it("maps a network error", async () => {
    const boom = (async () => {
      throw new Error("ECONNRESET");
    }) as unknown as typeof fetch;
    expect(await fetchCarrier("1", "K", { fetchImpl: boom })).toMatchObject({ ok: false, reason: "network" });
  });
});
