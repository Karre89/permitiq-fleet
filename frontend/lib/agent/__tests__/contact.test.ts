import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { contactDecision, loadContactStatus, ENGAGED_SIGN_IN_DAYS } from "../contact";
import { runAgent } from "../runner";
import { createFakeDb } from "./fake-db";

const NOW = new Date("2026-12-21T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();
const asDb = (db: unknown) => db as SupabaseClient;

describe("contactDecision", () => {
  it("is in contact once PermitIQ has sent the company an email", () => {
    expect(contactDecision({ sentEmailCount: 1, lastSignIns: [], now: NOW }).inContact).toBe(true);
  });

  it("is in contact after a recent sign-in", () => {
    expect(contactDecision({ sentEmailCount: 0, lastSignIns: [daysAgo(3)], now: NOW }).inContact).toBe(true);
  });

  it("holds a carrier who signed up months ago and has heard nothing", () => {
    const d = contactDecision({ sentEmailCount: 0, lastSignIns: [daysAgo(62), null], now: NOW });
    expect(d.inContact).toBe(false);
    expect(d.reason).toContain(String(ENGAGED_SIGN_IN_DAYS));
  });

  it("holds when nothing is known", () => {
    expect(contactDecision({ sentEmailCount: 0, lastSignIns: [], now: NOW }).inContact).toBe(false);
  });
});

describe("loadContactStatus", () => {
  it("counts only sent emails and reads sign-ins through profiles", async () => {
    const db = createFakeDb({
      outbound_emails: [
        { company_id: "a", status: "sent" },
        { company_id: "b", status: "draft" },
        { company_id: "c", status: "rejected" },
      ],
      profiles: [
        { id: "u-b", company_id: "b" },
        { id: "u-c", company_id: "c" },
      ],
    }) as any;
    db.auth = {
      admin: {
        listUsers: async () => ({
          data: { users: [{ id: "u-b", last_sign_in_at: daysAgo(90) }, { id: "u-c", last_sign_in_at: daysAgo(2) }] },
          error: null,
        }),
      },
    };
    const m = await loadContactStatus(asDb(db), ["a", "b", "c"], NOW);
    expect(m.get("a")?.inContact).toBe(true);
    expect(m.get("b")?.inContact).toBe(false);
    expect(m.get("c")?.inContact).toBe(true);
  });

  it("holds every company when a lookup fails", async () => {
    const db = createFakeDb({}, { missing: ["outbound_emails"] });
    const m = await loadContactStatus(asDb(db), ["a"], NOW);
    expect(m.get("a")?.inContact).toBe(false);
  });
});

describe("runAgent data requests", () => {
  function setup(sentBefore: boolean) {
    return createFakeDb({
      companies: [{ id: "co-1", name: "Test Carrier LLC", email: "owner@example.com", usdot_number: "1234567" }],
      compliance_deadlines: [
        {
          id: "dl-ucr",
          company_id: "co-1",
          deadline_type: "ucr",
          title: "UCR Annual Registration",
          due_date: "2026-12-31",
          status: "due_soon",
        },
      ],
      filing_jobs: [],
      agent_events: [],
      trucks: [],
      profiles: [],
      outbound_emails: sentBefore
        ? [{ id: "e-0", company_id: "co-1", status: "sent", kind: "outreach", dedupe_key: "outreach:x" }]
        : [],
    });
  }

  it("does not draft a cold data request", async () => {
    const db = setup(false);
    const summary = await runAgent(asDb(db), NOW);
    expect(db.tables.outbound_emails.filter((e) => e.kind === "agent")).toHaveLength(0);
    expect(summary.draftsQueued).toBe(0);
    expect(summary.requestsHeld).toBeGreaterThan(0);
    expect(db.tables.agent_events.some((e) => e.event_type === "data_request_waiting")).toBe(true);
  });

  it("drafts it once PermitIQ has emailed the carrier, with the UCR registration year", async () => {
    const db = setup(true);
    const summary = await runAgent(asDb(db), NOW);
    const drafts = db.tables.outbound_emails.filter((e) => e.kind === "agent");
    expect(summary.draftsQueued).toBeGreaterThan(0);
    const ucr = drafts.find((d) => String(d.subject).startsWith("UCR"));
    expect(ucr?.subject).toBe("UCR Registration for the 2027 registration year: a few details needed by December 31, 2026");
    expect(ucr?.status ?? "draft").toBe("draft");
  });
});
