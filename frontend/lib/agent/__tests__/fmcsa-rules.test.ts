import { describe, expect, it } from "vitest";
import type { FmcsaCarrier } from "@/lib/fmcsa";
import {
  FMCSA_RULE_CITATIONS,
  authorityFlags,
  draftStatusFor,
  keepFmcsaFlags,
  mcs150FromFmcsa,
  mergeFlags,
  previousMcs150DueDate,
  ucrApplicabilityFlag,
  ucrFleetSize,
} from "../fmcsa-rules";
import { makeFlag } from "../types";

const NOW = new Date("2026-12-09T12:00:00Z");

function carrier(overrides: Partial<FmcsaCarrier> = {}): FmcsaCarrier {
  return {
    usdot: "1234567",
    legalName: "X",
    dbaName: null,
    usdotStatus: "active",
    allowedToOperate: true,
    commonAuthority: "active",
    contractAuthority: "none",
    brokerAuthority: "none",
    operation: "interstate",
    operationDesc: "Interstate",
    powerUnits: 5,
    drivers: 4,
    mcs150Date: null,
    mcs150MileageYear: null,
    mcs150Outdated: null,
    address: { street: null, city: null, state: null, zip: null },
    ...overrides,
  };
}

describe("citations", () => {
  it("cites a source for every FMCSA rule", () => {
    for (const c of Object.values(FMCSA_RULE_CITATIONS)) expect(c.length).toBeGreaterThan(30);
  });
});

describe("mcs150FromFmcsa (49 CFR 390.19T)", () => {
  // USDOT 1234567: last digit 7 = July, next-to-last 6 = even years.
  it("finds the most recent scheduled date", () => {
    expect(previousMcs150DueDate("1234567", NOW)?.toISOString().slice(0, 10)).toBe("2026-07-31");
  });

  it("marks the deadline overdue when FMCSA's last MCS-150 predates the missed cycle", () => {
    const r = mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2024-03-01" }), "2028-07-31", NOW);
    expect(r).toMatchObject({ dueDate: "2026-07-31", status: "overdue", overdue: true });
    expect(r?.reason).toContain("390.19T");
    expect(r?.reason).toContain("2024-03-01");
  });

  it("treats a filing on the previous cycle's own date as that cycle, so overdue", () => {
    const r = mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2024-07-31" }), "2028-07-31", NOW);
    expect(r?.overdue).toBe(true);
  });

  it("does nothing when FMCSA shows a filing in the 24 months before the last date", () => {
    expect(mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2025-07-15" }), "2028-07-31", NOW)).toBeNull();
  });

  it("uses FMCSA's outdated indicator when no date is returned", () => {
    const r = mcs150FromFmcsa("1234567", carrier({ mcs150Outdated: true }), "2028-07-31", NOW);
    expect(r).toMatchObject({ dueDate: "2026-07-31", overdue: true });
  });

  it("returns null once the deadline already holds the overdue date", () => {
    expect(mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2024-03-01" }), "2026-07-31", NOW)).toBeNull();
  });

  it("moves a past-due deadline forward once FMCSA shows a new filing", () => {
    const r = mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2026-11-20" }), "2026-07-31", NOW);
    expect(r).toMatchObject({ dueDate: "2028-07-31", status: "upcoming", overdue: false });
  });

  it("returns null without FMCSA data or a USDOT number", () => {
    expect(mcs150FromFmcsa("1234567", carrier(), "2028-07-31", NOW)).toBeNull();
    expect(mcs150FromFmcsa("1234567", null, "2028-07-31", NOW)).toBeNull();
    expect(mcs150FromFmcsa(null, carrier({ mcs150Date: "2020-01-01" }), "2028-07-31", NOW)).toBeNull();
  });

  it("ignores a future MCS-150 date", () => {
    expect(mcs150FromFmcsa("1234567", carrier({ mcs150Date: "2027-01-01" }), "2028-07-31", NOW)).toBeNull();
  });
});

describe("ucrApplicabilityFlag", () => {
  it("flags an intrastate-only carrier for a human, never removes anything", () => {
    const f = ucrApplicabilityFlag(carrier({ operation: "intrastate_non_hm", operationDesc: "Intrastate Only (Non-HM)" }), NOW);
    expect(f?.kind).toBe("fmcsa_ucr_may_not_apply");
    expect(f?.severity).toBe("medium");
    expect(f?.message).toContain("14504a");
  });

  it("does not flag interstate carriers, unknown operation, or intrastate brokers", () => {
    expect(ucrApplicabilityFlag(carrier(), NOW)).toBeNull();
    expect(ucrApplicabilityFlag(carrier({ operation: null }), NOW)).toBeNull();
    expect(ucrApplicabilityFlag(carrier({ operation: "intrastate_hm", brokerAuthority: "active" }), NOW)).toBeNull();
  });
});

describe("ucrFleetSize", () => {
  it("uses FMCSA power units when PermitIQ has no trucks, with a flag", () => {
    const r = ucrFleetSize(0, 5, NOW);
    expect(r.fleetSize).toBe(5);
    expect(r.source).toBe("fmcsa_power_units");
    expect(r.flag?.kind).toBe("fmcsa_power_units_mismatch");
  });

  it("uses FMCSA power units when PermitIQ has fewer, with a flag", () => {
    expect(ucrFleetSize(2, 5, NOW)).toMatchObject({ fleetSize: 5, source: "fmcsa_power_units" });
  });

  it("keeps PermitIQ's higher count but still flags the disagreement", () => {
    const r = ucrFleetSize(8, 5, NOW);
    expect(r).toMatchObject({ fleetSize: 8, source: "permitiq_trucks" });
    expect(r.flag).not.toBeNull();
  });

  it("no flag when they agree or FMCSA has no count", () => {
    expect(ucrFleetSize(5, 5, NOW).flag).toBeNull();
    expect(ucrFleetSize(3, null, NOW)).toEqual({ fleetSize: 3, source: "permitiq_trucks", flag: null });
    expect(ucrFleetSize(3, 0, NOW).flag).toBeNull();
  });
});

describe("authorityFlags", () => {
  it("raises high flags for not allowed to operate, inactive USDOT and inactive authority", () => {
    const flags = authorityFlags(
      carrier({ allowedToOperate: false, usdotStatus: "inactive", commonAuthority: "inactive" }),
      NOW,
    );
    expect(flags.map((f) => f.kind)).toEqual([
      "fmcsa_not_allowed_to_operate",
      "fmcsa_usdot_inactive",
      "fmcsa_authority_inactive",
    ]);
    expect(flags.every((f) => f.severity === "high")).toBe(true);
  });

  it("no authority flag when another authority type is active or none is held", () => {
    expect(authorityFlags(carrier({ commonAuthority: "inactive", contractAuthority: "active" }), NOW)).toEqual([]);
    expect(authorityFlags(carrier({ commonAuthority: "none" }), NOW)).toEqual([]);
    expect(authorityFlags(carrier(), NOW)).toEqual([]);
    expect(authorityFlags(null, NOW)).toEqual([]);
  });
});

describe("flag bookkeeping", () => {
  it("adds a flag kind once, even after a person resolved it", () => {
    const resolved = { ...makeFlag("fmcsa_usdot_inactive", "x", "high", NOW), resolved_at: NOW.toISOString() };
    const { flags, added } = mergeFlags([resolved], [makeFlag("fmcsa_usdot_inactive", "x", "high", NOW)]);
    expect(added).toEqual([]);
    expect(flags).toHaveLength(1);
  });

  it("keeps only FMCSA flags across a redraft", () => {
    const kept = keepFmcsaFlags([
      makeFlag("fmcsa_authority_inactive", "x", "high", NOW),
      makeFlag("miles_variance", "y", "medium", NOW),
    ]);
    expect(kept.map((f) => f.kind)).toEqual(["fmcsa_authority_inactive"]);
  });
});

describe("draftStatusFor", () => {
  it("is flagged only while a flag is open", () => {
    const open = makeFlag("fmcsa_usdot_inactive", "x", "high", NOW);
    expect(draftStatusFor([])).toBe("drafted");
    expect(draftStatusFor([open])).toBe("flagged");
    expect(draftStatusFor([{ ...open, resolved_at: NOW.toISOString() }])).toBe("drafted");
  });
});
