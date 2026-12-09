import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import interstate from "../../__tests__/fixtures/fmcsa-carrier-interstate.json";
import intrastate from "../../__tests__/fixtures/fmcsa-carrier-intrastate-inactive.json";
import { carrierToRow, parseCarrier, type FetchCarrierResult } from "@/lib/fmcsa";
import { assessData, buildDraft, type JobData } from "../drafts";
import { applyFmcsaJobFlags, loadFmcsaCarriers } from "../fmcsa-step";
import { runAgent } from "../runner";
import { createFakeDb } from "./fake-db";

// No network anywhere in this file: FMCSA is an injected function over
// the fixtures, the database is in memory.

const NOW = new Date("2026-12-09T12:00:00Z");
const asDb = (db: unknown) => db as SupabaseClient;

const COMPANY_A = { id: "co-a", name: "Fast Lane", usdot_number: "1234567", email: null };
const COMPANY_B = { id: "co-b", name: "Local Haul", usdot_number: "7654321", email: null };
const NO_DOT = { id: "co-c", name: "No DOT", usdot_number: null, email: null };

function fixtureFetch(calls: string[] = []) {
  return async (usdot: string): Promise<FetchCarrierResult> => {
    calls.push(usdot);
    const body = usdot === "1234567" ? interstate : usdot === "7654321" ? intrastate : { content: null };
    const carrier = parseCarrier(body, usdot);
    return carrier ? { ok: true, carrier, raw: (body as { content: unknown }).content } : { ok: false, reason: "not_found" };
  };
}

describe("loadFmcsaCarriers", () => {
  it("skips safely without FMCSA_API_KEY", async () => {
    const calls: string[] = [];
    const db = createFakeDb({ fmcsa_snapshots: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A], NOW, { webKey: null, fetchCarrierImpl: fixtureFetch(calls) });
    expect(ctx.summary).toMatchObject({ status: "skipped", reason: "FMCSA_API_KEY is not set" });
    expect(calls).toEqual([]);
  });

  it("skips safely when migration 015 has not run", async () => {
    const calls: string[] = [];
    const db = createFakeDb({}, { missing: ["fmcsa_snapshots"] });
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A], NOW, { webKey: "K", fetchCarrierImpl: fixtureFetch(calls) });
    expect(ctx.summary.status).toBe("skipped");
    expect(ctx.summary.reason).toContain("015_fmcsa_snapshots.sql");
    expect(calls).toEqual([]);
  });

  it("fetches companies with a USDOT number, stores snapshots and logs flags", async () => {
    const calls: string[] = [];
    const db = createFakeDb({ fmcsa_snapshots: [], agent_events: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A, COMPANY_B, NO_DOT], NOW, {
      webKey: "K",
      fetchCarrierImpl: fixtureFetch(calls),
    });
    expect(calls.sort()).toEqual(["1234567", "7654321"]);
    expect(ctx.summary).toMatchObject({ status: "ok", fetched: 2, reused: 0, failed: 0 });
    expect(db.tables.fmcsa_snapshots).toHaveLength(2);

    const b = db.tables.fmcsa_snapshots.find((r) => r.company_id === "co-b")!;
    expect(b.flags.map((f: { kind: string }) => f.kind)).toEqual([
      "fmcsa_not_allowed_to_operate",
      "fmcsa_usdot_inactive",
      "fmcsa_authority_inactive",
      "fmcsa_ucr_may_not_apply",
    ]);
    const alerts = db.tables.agent_events.filter((e) => e.company_id === "co-b" && e.event_type === "fmcsa_alert");
    expect(alerts).toHaveLength(3);
    expect(db.tables.agent_events.some((e) => e.company_id === "co-a" && e.event_type === "fmcsa_alert")).toBe(false);
  });

  it("reuses a snapshot under 7 days old and refetches an older one", async () => {
    const calls: string[] = [];
    const fresh = carrierToRow("co-a", "1234567", parseCarrier(interstate, "1234567"), null, new Date("2026-12-05T00:00:00Z"));
    const stale = carrierToRow("co-b", "7654321", parseCarrier(intrastate, "7654321"), null, new Date("2026-11-20T00:00:00Z"));
    const db = createFakeDb({ fmcsa_snapshots: [fresh, stale], agent_events: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A, COMPANY_B], NOW, {
      webKey: "K",
      fetchCarrierImpl: fixtureFetch(calls),
    });
    expect(calls).toEqual(["7654321"]);
    expect(ctx.summary).toMatchObject({ fetched: 1, reused: 1 });
    expect(ctx.carriers.get("co-a")?.powerUnits).toBe(5);
  });

  it("refetches when the company's USDOT number changed", async () => {
    const calls: string[] = [];
    const old = carrierToRow("co-a", "1111111", parseCarrier(interstate, "1111111"), null, new Date("2026-12-08T00:00:00Z"));
    const db = createFakeDb({ fmcsa_snapshots: [old], agent_events: [] });
    await loadFmcsaCarriers(asDb(db), [COMPANY_A], NOW, { webKey: "K", fetchCarrierImpl: fixtureFetch(calls) });
    expect(calls).toEqual(["1234567"]);
  });

  it("FMCSA errors never throw and are retried next run (nothing stored)", async () => {
    const db = createFakeDb({ fmcsa_snapshots: [], agent_events: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A, COMPANY_B], NOW, {
      webKey: "K",
      fetchCarrierImpl: async (usdot) => {
        if (usdot === "1234567") throw new Error("socket hang up");
        return { ok: false, reason: "timeout" };
      },
    });
    expect(ctx.summary).toMatchObject({ status: "ok", failed: 2, fetched: 0 });
    expect(db.tables.fmcsa_snapshots).toHaveLength(0);
  });

  it("stores a not-found result and asks a person to check the USDOT number", async () => {
    const db = createFakeDb({ fmcsa_snapshots: [], agent_events: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), [{ ...COMPANY_A, usdot_number: "999" }], NOW, {
      webKey: "K",
      fetchCarrierImpl: fixtureFetch(),
    });
    expect(ctx.summary.notFound).toBe(1);
    expect(db.tables.fmcsa_snapshots[0]).toMatchObject({ ok: false, error: "not_found" });
    expect(db.tables.agent_events[0].event_type).toBe("fmcsa_not_found");
  });

  it("a rejected key stores nothing, tells no customer, stops calling FMCSA and reports skipped", async () => {
    const db = createFakeDb({ fmcsa_snapshots: [], agent_events: [] });
    const calls: string[] = [];
    const companies = Array.from({ length: 8 }, (_, i) => ({ ...COMPANY_A, id: `co-${i}`, usdot_number: String(3000000 + i) }));
    const ctx = await loadFmcsaCarriers(asDb(db), companies, NOW, {
      webKey: "BAD",
      fetchCarrierImpl: async (usdot) => {
        calls.push(usdot);
        return { ok: false, reason: "bad_key", detail: "Webkey not found" };
      },
    });
    expect(ctx.summary.status).toBe("skipped");
    expect(ctx.summary.reason).toContain("Webkey not found");
    expect(db.tables.fmcsa_snapshots).toHaveLength(0);
    expect(db.tables.agent_events).toHaveLength(0);
    // Concurrency is 3, so at most the first batch went out before it stopped.
    expect(calls.length).toBeLessThanOrEqual(3);
  });

  it("retries a not-found record after a day, keeps a good record for 7 days", async () => {
    const twoDaysAgo = new Date(NOW.getTime() - 2 * 24 * 3600 * 1000).toISOString();
    const notFound = { ...carrierToRow("co-a", "1234567", null, null, NOW, "not_found"), fetched_at: twoDaysAgo };
    const good = { ...carrierToRow("co-b", "7654321", parseCarrier(intrastate, "7654321"), intrastate.content, NOW, null), fetched_at: twoDaysAgo };
    const db = createFakeDb({ fmcsa_snapshots: [notFound, good], agent_events: [] });
    const calls: string[] = [];
    const ctx = await loadFmcsaCarriers(asDb(db), [COMPANY_A, COMPANY_B], NOW, {
      webKey: "K",
      fetchCarrierImpl: fixtureFetch(calls),
    });
    expect(calls).toEqual(["1234567"]);
    expect(ctx.summary).toMatchObject({ fetched: 1, reused: 1 });
  });
});

describe("applyFmcsaJobFlags", () => {
  it("flags open jobs once, turns a clean draft into flagged, leaves approved jobs alone", async () => {
    const carrier = parseCarrier(intrastate, "7654321")!;
    const db = createFakeDb({
      agent_events: [],
      filing_jobs: [
        { id: "j1", company_id: "co-b", filing_type: "UCR", status: "drafted", flags: [] },
        { id: "j2", company_id: "co-b", filing_type: "IFTA", status: "data_needed", flags: [] },
        { id: "j3", company_id: "co-b", filing_type: "IFTA", status: "approved", flags: [] },
      ],
    });
    await applyFmcsaJobFlags(asDb(db), COMPANY_B, carrier, NOW);
    const [j1, j2, j3] = db.tables.filing_jobs;
    expect(j1.status).toBe("flagged");
    expect(j1.flags.map((f: { kind: string }) => f.kind)).toContain("fmcsa_ucr_may_not_apply");
    expect(j2.flags.map((f: { kind: string }) => f.kind)).not.toContain("fmcsa_ucr_may_not_apply");
    expect(j2.flags).toHaveLength(3);
    expect(j3.flags).toEqual([]);

    await applyFmcsaJobFlags(asDb(db), COMPANY_B, carrier, NOW);
    expect(db.tables.filing_jobs[0].flags).toHaveLength(4);
  });
});

describe("data asks never request what FMCSA gave us", () => {
  const base: JobData = {
    company: { id: "co-a", name: "Fast Lane", usdot_number: "1234567", address: null },
    trucks: [],
    documentTypes: [],
    iftaRows: [],
    priorIftaRows: [],
    distanceRows: [],
  };
  const fmcsa = parseCarrier(interstate, "1234567")!;

  it("UCR: no fleet-size ask when FMCSA reports power units", () => {
    expect(assessData("UCR", "2027", base).missing).toHaveLength(1);
    expect(assessData("UCR", "2027", { ...base, fmcsa })).toEqual({ complete: true, missing: [] });
  });

  it("MCS-150 / BOC-3: no address ask when FMCSA has the business address", () => {
    expect(assessData("MCS_150", "2026", base).missing).toEqual(["Business address on the company profile"]);
    expect(assessData("MCS_150", "2026", { ...base, fmcsa }).complete).toBe(true);
    expect(assessData("BOC_3", "initial", { ...base, fmcsa }).complete).toBe(true);
  });

  it("UCR draft is priced on FMCSA power units and flagged", () => {
    const { payload, flags } = buildDraft("UCR", "2027", null, { ...base, fmcsa }, NOW);
    expect(payload.computed).toMatchObject({ fleetSize: 5, fleetSizeSource: "fmcsa_power_units", bracket: "3-5 vehicles" });
    expect(flags.map((f) => f.kind)).toEqual(["fmcsa_power_units_mismatch"]);
    expect(payload.fmcsa).toMatchObject({ powerUnits: 5, mcs150Date: "2025-07-15" });
  });
});

describe("runAgent with FMCSA", () => {
  it("marks MCS-150 overdue from FMCSA's date and opens the job", async () => {
    const db = createFakeDb({
      companies: [COMPANY_B],
      agent_settings: [],
      filing_jobs: [],
      fmcsa_snapshots: [],
      agent_events: [],
      compliance_deadlines: [
        { id: "d-mcs", company_id: "co-b", deadline_type: "mcs150", due_date: "2028-01-31", status: "upcoming", truck_id: null },
      ],
    });
    const summary = await runAgent(asDb(db), NOW, { webKey: "K", fetchCarrierImpl: fixtureFetch() });
    expect(summary.errors).toEqual([]);
    expect(summary.fmcsa).toMatchObject({ status: "ok", fetched: 1 });

    // USDOT 7654321: January, even years. FMCSA's last MCS-150 is 2021-03-01.
    expect(db.tables.compliance_deadlines[0]).toMatchObject({ due_date: "2026-01-31", status: "overdue" });
    const job = db.tables.filing_jobs.find((j) => j.filing_type === "MCS_150");
    expect(job).toBeDefined();
    expect(job!.due_date).toBe("2026-01-31");
    // Authority flags reach the job for a person to see.
    expect(job!.flags.map((f: { kind: string }) => f.kind)).toContain("fmcsa_not_allowed_to_operate");
  });

  it("runs normally when the FMCSA step is skipped", async () => {
    const db = createFakeDb(
      { companies: [COMPANY_A], agent_settings: [], filing_jobs: [], agent_events: [], compliance_deadlines: [] },
      { missing: ["fmcsa_snapshots"] },
    );
    const summary = await runAgent(asDb(db), NOW, { webKey: "K", fetchCarrierImpl: fixtureFetch() });
    expect(summary.errors).toEqual([]);
    expect(summary.fmcsa?.status).toBe("skipped");
  });
});

describe("fetch cap", () => {
  it("fetches at most FMCSA_MAX_FETCHES_PER_RUN per run and defers the rest", async () => {
    const companies = Array.from({ length: 35 }, (_, i) => ({ id: `c${i}`, name: `C${i}`, usdot_number: String(1000 + i) }));
    const calls: string[] = [];
    const db = createFakeDb({ fmcsa_snapshots: [], agent_events: [] });
    const ctx = await loadFmcsaCarriers(asDb(db), companies, NOW, { webKey: "K", fetchCarrierImpl: fixtureFetch(calls) });
    expect(calls).toHaveLength(30);
    expect(ctx.summary.deferred).toBe(5);
  });
});
