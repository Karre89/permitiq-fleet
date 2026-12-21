import { describe, expect, it } from "vitest";
import { dataRequestEmail, filingPeriodLabel, readableDate } from "../emails";

describe("data request email", () => {
  it("names the UCR registration year, not the due-date year", () => {
    expect(filingPeriodLabel("UCR", "2027")).toBe("the 2027 registration year");
    expect(filingPeriodLabel("IFTA", "2026-Q4")).toBe("Q4 2026");
    expect(readableDate("2027-01-31")).toBe("January 31, 2027");
  });

  it("reads plainly and has no em dashes", () => {
    const t = dataRequestEmail({
      companyName: "CHRISTY TRANSPORT llc",
      filingType: "UCR",
      period: "2027",
      dueDate: "2026-12-31",
      missing: ["Fleet size \u2014 no trucks on file to price the UCR fee"],
      jobId: "job-1",
      askNumber: 1,
    });
    expect(t.subject).not.toMatch(/2026\)/);
    expect(t.text).toContain("Fleet size: no trucks on file");
    expect(t.text).not.toContain("team,");
    for (const part of [t.subject, t.text, t.html]) expect(part).not.toContain("\u2014");
  });

  it("escapes HTML in the company name", () => {
    const t = dataRequestEmail({
      companyName: "A<b>&Co",
      filingType: "IRP",
      period: "2026",
      dueDate: "2026-12-31",
      missing: ["x"],
      jobId: "j",
      askNumber: 1,
    });
    expect(t.html).toContain("A&lt;b&gt;&amp;Co");
  });
});
