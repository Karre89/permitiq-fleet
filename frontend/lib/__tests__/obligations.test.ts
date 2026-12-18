import { describe, expect, it } from "vitest";
import { buildObligations, deadlineTypeForFiling, type DeadlineRow, type FilingRow } from "@/lib/obligations";

const NOW = new Date(2026, 11, 17, 12, 0, 0);

const dl = (over: Partial<DeadlineRow>): DeadlineRow => ({
  id: "d1",
  deadline_type: "ucr",
  title: "UCR Annual Registration",
  due_date: "2026-12-31",
  status: "due_soon",
  filing_id: null,
  ...over,
});

const fl = (over: Partial<FilingRow>): FilingRow => ({
  id: "f1",
  filing_type: "UCR",
  status: "pending",
  expiration_date: "2026-12-31",
  ...over,
});

describe("buildObligations", () => {
  it("keeps a custom deadline title", () => {
    const s = buildObligations([dl({ deadline_type: "ifta", title: "IFTA Q4 (Oregon fleet)" })], [], NOW);
    expect(s.list[0].label).toBe("IFTA Q4 (Oregon fleet)");
  });

  it("falls back to the type label when the title is empty", () => {
    const s = buildObligations([dl({ title: "  " })], [], NOW);
    expect(s.list[0].label).toBe("UCR Registration");
  });

  it("an open linked deadline represents its filing (no duplicate)", () => {
    const s = buildObligations([dl({ filing_id: "f1" })], [fl({ expiration_date: "2027-03-01" })], NOW);
    expect(s.open).toBe(1);
  });

  it("a dismissed linked deadline does not hide its filing", () => {
    const s = buildObligations(
      [dl({ status: "dismissed", filing_id: "f1" })],
      [fl({ filing_type: "INSURANCE", expiration_date: "2027-03-01" })],
      NOW,
    );
    expect(s.list.map((o) => o.id)).toEqual(["filing-f1"]);
  });

  it("an unlinked filing for the same obligation is not counted twice", () => {
    // Production has exactly this: UCR filings with no filing_id link.
    const s = buildObligations([dl({})], [fl({ expiration_date: "2026-12-31" }), fl({ id: "f2", expiration_date: "2027-01-10" })], NOW);
    expect(s.open).toBe(1);
    expect(s.dueSoon).toBe(1);
  });

  it("the same type far apart is two obligations", () => {
    const s = buildObligations([dl({ deadline_type: "ifta", due_date: "2027-01-31" })], [fl({ filing_type: "IFTA", expiration_date: "2027-04-30" })], NOW);
    expect(s.open).toBe(2);
  });

  it("an unmapped filing type is never merged", () => {
    const s = buildObligations([dl({})], [fl({ filing_type: "INSURANCE" })], NOW);
    expect(s.open).toBe(2);
  });

  it("counts a completed deadline and its filed filing once", () => {
    const s = buildObligations(
      [dl({ status: "completed", filing_id: "f1" })],
      [fl({ status: "filed", expiration_date: null })],
      NOW,
    );
    expect(s.completed).toBe(1);
  });

  it("a filed filing still shown as an open renewal is not also completed", () => {
    const s = buildObligations([], [fl({ status: "filed", filing_type: "INSURANCE", expiration_date: "2027-06-01" })], NOW);
    expect(s.open).toBe(1);
    expect(s.completed).toBe(0);
  });

  it("buckets add up to the open count", () => {
    const s = buildObligations(
      [dl({ id: "a", due_date: "2026-12-10" }), dl({ id: "b", deadline_type: "irp", due_date: "2026-12-31" }), dl({ id: "c", deadline_type: "2290", due_date: "2027-08-31" })],
      [],
      NOW,
    );
    expect([s.overdue, s.dueSoon, s.onTrack]).toEqual([1, 1, 1]);
    expect(s.overdue + s.dueSoon + s.onTrack).toBe(s.open);
    expect(s.list[0].days).toBe(-7);
  });
});

describe("deadlineTypeForFiling", () => {
  it("maps known filing types", () => {
    expect(deadlineTypeForFiling("HVUT")).toBe("2290");
    expect(deadlineTypeForFiling("MCS-150")).toBe("mcs150");
    expect(deadlineTypeForFiling("BOC-3")).toBe("boc3");
    expect(deadlineTypeForFiling("MEDICAL")).toBeNull();
  });
});
