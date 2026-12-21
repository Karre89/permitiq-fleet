import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { queueEmail } from "@/lib/outbox";
import { createFakeDb } from "@/lib/agent/__tests__/fake-db";

// The fake upsert always inserts; to exercise the "already queued" path,
// wrap it so an upsert with an existing dedupe_key returns no row.
function dedupingDb(rows: any[]) {
  const db = createFakeDb({ outbound_emails: rows });
  const from = db.from.bind(db);
  (db as any).from = (table: string) => {
    const q = from(table);
    const upsert = q.upsert.bind(q);
    q.upsert = (payload: any) => {
      const exists = rows.some((r) => r.dedupe_key === payload.dedupe_key);
      if (!exists) return upsert(payload);
      return { select: async () => ({ data: [], error: null }) };
    };
    return q;
  };
  return db;
}

const base = { kind: "agent" as const, to: "a@example.com", html: "<p>new</p>", text: "new", dedupeKey: "k1" };

describe("queueEmail refresh", () => {
  it("updates an unedited draft with the new content", async () => {
    const rows = [{ id: "1", dedupe_key: "k1", status: "draft", edited: false, subject: "old" }];
    const r = await queueEmail(dedupingDb(rows) as unknown as SupabaseClient, { ...base, subject: "new" });
    expect(r.alreadyQueued).toBe(true);
    expect(rows[0].subject).toBe("new");
  });

  it("never touches an edited, sent or rejected email", async () => {
    const rows = [
      { id: "1", dedupe_key: "k1", status: "draft", edited: true, subject: "mine" },
    ];
    await queueEmail(dedupingDb(rows) as unknown as SupabaseClient, { ...base, subject: "new" });
    expect(rows[0].subject).toBe("mine");
    for (const status of ["sent", "rejected"]) {
      const r2 = [{ id: "2", dedupe_key: "k1", status, edited: false, subject: "keep" }];
      await queueEmail(dedupingDb(r2) as unknown as SupabaseClient, { ...base, subject: "new" });
      expect(r2[0].subject).toBe("keep");
    }
  });
});
