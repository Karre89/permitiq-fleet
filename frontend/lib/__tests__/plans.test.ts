import { describe, expect, it } from "vitest";
import { fileForMeFeeNote, fileForMeMenu, fileForMePrice } from "../plans";

// FMCSA: the MCS-150 biennial update is free to file
// (fmcsa.dot.gov/BiennialUpdate). The $99 is PermitIQ's service fee.
describe("File-For-Me MCS-150 wording", () => {
  it("keeps the $99 price", () => {
    expect(fileForMePrice).toBe(99);
  });

  it("says the MCS-150 update has no government fee", () => {
    const mcs150 = fileForMeMenu.find((m) => m.filing.startsWith("MCS-150"));
    expect(mcs150?.note).toContain("no government fee");
  });

  it("says the $99 is a service fee and carriers can file free with FMCSA", () => {
    expect(fileForMeFeeNote).toContain("service fee");
    expect(fileForMeFeeNote).toContain("no cost");
    expect(fileForMeFeeNote).toContain("fmcsa.dot.gov/BiennialUpdate");
    expect(fileForMeFeeNote).not.toMatch(/—/);
  });
});
