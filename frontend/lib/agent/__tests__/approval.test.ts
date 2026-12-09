import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { promoteDraft } from "../rules";
import { runAgent } from "../runner";
import { JOB_STATUSES, type AgentFlag, type FilingJob } from "../types";
import { createFakeDb } from "./fake-db";

// Founder decision D1: the customer approves every filing. The agent
// never sets "approved", whatever agent_settings.approval_mode says.

const NOW = new Date("2026-12-09T12:00:00Z");
const COMPANY = "company-1";

function flag(resolved: boolean): AgentFlag {
  return {
    kind: "test",
    message: "check this",
    severity: "low",
    created_at: NOW.toISOString(),
    resolved_at: resolved ? NOW.toISOString() : null,
  };
}

function job(overrides: Partial<FilingJob>): FilingJob {
  return {
    id: "job-1",
    company_id: COMPANY,
    truck_id: null,
    deadline_id: null,
    filing_type: "IFTA",
    period: "2026-Q3",
    due_date: "2026-10-31",
    status: "drafted",
    draft_payload: { computed: {} },
    flags: [],
    asks_count: 0,
    created_at: NOW.toISOString(),
    updated_at: NOW.toISOString(),
    ...overrides,
  };
}

describe("promoteDraft", () => {
  it("sends a clean draft to awaiting_approval", () => {
    expect(promoteDraft(job({ status: "drafted" }))?.status).toBe("awaiting_approval");
  });

  it("sends a draft with only resolved flags to awaiting_approval", () => {
    expect(promoteDraft(job({ status: "drafted", flags: [flag(true)] }))?.status).toBe(
      "awaiting_approval",
    );
  });

  it("sends a flagged draft to awaiting_approval and counts open flags", () => {
    const p = promoteDraft(job({ status: "flagged", flags: [flag(false), flag(true)] }));
    expect(p?.status).toBe("awaiting_approval");
    expect(p?.message).toContain("1 unresolved flag");
  });

  it("never returns approved for any status", () => {
    for (const status of JOB_STATUSES) {
      const p = promoteDraft(job({ status }));
      expect(p === null || p.status === "awaiting_approval").toBe(true);
    }
  });

  it("leaves non-draft statuses alone", () => {
    for (const status of ["upcoming", "awaiting_approval", "approved", "submitted"] as const) {
      expect(promoteDraft(job({ status }))).toBeNull();
    }
  });
});

describe("runAgent approval (D1)", () => {
  function seed(approvalMode: "all" | "flagged_only") {
    return createFakeDb({
      companies: [{ id: COMPANY, name: "Test Carrier", email: null, usdot_number: null }],
      agent_settings: [{ company_id: COMPANY, approval_mode: approvalMode }],
      filing_jobs: [
        job({ id: "clean", status: "drafted", flags: [] }),
        job({ id: "resolved", status: "flagged", period: "2026-Q2", flags: [flag(true)] }),
      ],
      compliance_deadlines: [],
      agent_events: [],
    });
  }

  for (const mode of ["flagged_only", "all"] as const) {
    it(`puts a clean draft in awaiting_approval when approval_mode='${mode}'`, async () => {
      const db = seed(mode);
      const summary = await runAgent(db as unknown as SupabaseClient, NOW);
      expect(summary.errors).toEqual([]);

      const jobs = db.tables.filing_jobs;
      expect(jobs.find((j) => j.id === "clean")?.status).toBe("awaiting_approval");
      expect(jobs.find((j) => j.id === "resolved")?.status).toBe("awaiting_approval");
      expect(jobs.some((j) => j.status === "approved")).toBe(false);

      const types = db.tables.agent_events.map((e) => e.event_type);
      expect(types).not.toContain("auto_approved");
      expect(types).not.toContain("approved");
    });
  }
});
