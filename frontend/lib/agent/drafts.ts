/**
 * Compliance Agent — data assessment + draft building (pure functions).
 *
 * What a "draft" honestly is, per filing type:
 *
 * - IFTA: the REAL computed return. buildDraft runs the existing
 *   calculation engine (lib/ifta.ts calculateIftaReturn) over the
 *   company's ifta_mileage rows for the quarter and stores the full
 *   engine output as the draft payload. Anomaly checks run here too.
 * - UCR: a data packet PLUS a computed amount — the existing UCR
 *   calculator (lib/calculators/ucr-calculator.ts) prices the fee
 *   from the fleet size on file.
 * - FORM_2290 / IRP / MCS_150 / BOC_3: a structured data packet +
 *   checklist. There is no engine output to store: the 2290 tax
 *   depends on per-vehicle gross weight (not stored on trucks), IRP
 *   fees are computed by the base state, and MCS-150 / BOC-3 are
 *   verify-and-submit filings. The packet assembles everything the
 *   human needs to file in the portal in one pass.
 */

import { calculateIftaReturn, type IftaMileageInput, type IftaReturn } from "@/lib/ifta";
import { calculateUcr } from "@/lib/calculators/ucr-calculator";
import type { FmcsaCarrier } from "@/lib/fmcsa";
import { ucrFleetSize } from "./fmcsa-rules";
import { UCR_FEE_SOURCE } from "./rules";
import { makeFlag, type AgentFlag, type FilingJobType } from "./types";

// --- Snapshots the runner gathers from the database ---

export interface CompanySnapshot {
  id: string;
  name: string;
  usdot_number?: string | null;
  mc_number?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zip_code?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface TruckSnapshot {
  id: string;
  vin: string;
  license_plate: string;
  state: string;
  year: number;
  make: string;
  model: string;
  status: string;
}

export interface JobData {
  company: CompanySnapshot;
  trucks: TruckSnapshot[];
  /** file_type values present in the document hub (insurance, registration, ...) */
  documentTypes: string[];
  /** Jurisdiction-aggregated mileage/fuel for the job's IFTA period. */
  iftaRows: IftaMileageInput[];
  /** Jurisdiction-aggregated mileage/fuel for the prior IFTA quarter. */
  priorIftaRows: IftaMileageInput[];
  /** Most recent quarter's rows, used as IRP distance records. */
  distanceRows: IftaMileageInput[];
  /**
   * Latest FMCSA carrier record for the company's USDOT number, when one
   * has been fetched. Anything FMCSA gives us is never asked of the
   * carrier again.
   */
  fmcsa?: FmcsaCarrier | null;
}

function fmcsaHasAddress(fmcsa: FmcsaCarrier | null | undefined): boolean {
  return Boolean(fmcsa?.address.street && fmcsa.address.city && fmcsa.address.state);
}

function fmcsaPowerUnits(fmcsa: FmcsaCarrier | null | undefined): number {
  return fmcsa?.powerUnits && fmcsa.powerUnits > 0 ? fmcsa.powerUnits : 0;
}

// --- Assessment ---

export interface Assessment {
  complete: boolean;
  /** Human-readable missing items, used in the data-request email. */
  missing: string[];
}

export function assessData(
  filingType: FilingJobType,
  period: string,
  data: JobData,
): Assessment {
  const missing: string[] = [];
  const { company, trucks, documentTypes } = data;

  switch (filingType) {
    case "IFTA": {
      const totalMiles = data.iftaRows.reduce((s, r) => s + r.miles, 0);
      const totalFuel = data.iftaRows.reduce((s, r) => s + r.fuel_gallons, 0);
      if (data.iftaRows.length === 0 || totalMiles <= 0) {
        missing.push(
          `Mileage records for ${period} — sync your ELD or add jurisdiction mileage for the quarter`,
        );
      } else if (totalFuel <= 0) {
        missing.push(
          `Fuel purchase records for ${period} — mileage is on file but no fuel gallons by jurisdiction`,
        );
      }
      break;
    }
    case "FORM_2290": {
      if (trucks.length === 0) {
        missing.push("Vehicle list — no trucks on file to file Form 2290 for");
      }
      break;
    }
    case "UCR": {
      // FMCSA's power-unit count prices the fee when no trucks are on file.
      if (trucks.length === 0 && fmcsaPowerUnits(data.fmcsa) === 0) {
        missing.push("Fleet size — no trucks on file to price the UCR fee");
      }
      break;
    }
    case "IRP": {
      if (trucks.length === 0) {
        missing.push("Vehicle list — no trucks on file for the IRP renewal");
      }
      if (!documentTypes.includes("registration")) {
        missing.push(
          "Your current IRP cab card, uploaded to the document hub as a registration document with its expiration date (that date is your renewal deadline)",
        );
      }
      break;
    }
    case "MCS_150": {
      if (!company.usdot_number) missing.push("USDOT number on the company profile");
      if (!company.address && !fmcsaHasAddress(data.fmcsa)) {
        missing.push("Business address on the company profile");
      }
      break;
    }
    case "BOC_3": {
      if (!company.usdot_number) missing.push("USDOT number on the company profile");
      if (!company.address && !fmcsaHasAddress(data.fmcsa)) {
        missing.push("Business address on the company profile");
      }
      break;
    }
  }

  return { complete: missing.length === 0, missing };
}

// --- IFTA anomaly checks ---

export function checkIftaAnomalies(
  current: IftaMileageInput[],
  prior: IftaMileageInput[],
  now: Date,
): AgentFlag[] {
  const flags: AgentFlag[] = [];

  const curMiles = current.reduce((s, r) => s + r.miles, 0);
  const priorMiles = prior.reduce((s, r) => s + r.miles, 0);

  // Total miles moved more than 25% vs. the prior quarter
  if (priorMiles > 0 && curMiles > 0) {
    const change = (curMiles - priorMiles) / priorMiles;
    if (Math.abs(change) > 0.25) {
      flags.push(
        makeFlag(
          "miles_variance",
          `Total miles changed ${change > 0 ? "+" : ""}${Math.round(change * 100)}% vs. prior quarter (${Math.round(priorMiles).toLocaleString()} -> ${Math.round(curMiles).toLocaleString()} miles).`,
          "medium",
          now,
        ),
      );
    }
  }

  // Jurisdiction with miles but no fuel (only meaningful when the
  // quarter has fuel recorded somewhere — completeness guarantees that)
  for (const row of current) {
    if (row.miles > 0 && row.fuel_gallons <= 0) {
      flags.push(
        makeFlag(
          "miles_no_fuel",
          `${row.jurisdiction}: ${Math.round(row.miles).toLocaleString()} miles driven but no fuel purchased in this jurisdiction.`,
          "medium",
          now,
        ),
      );
    }
  }

  // Jurisdiction present last quarter, gone entirely this quarter
  const currentJur = new Set(current.filter((r) => r.miles > 0).map((r) => r.jurisdiction));
  for (const row of prior) {
    if (row.miles > 0 && !currentJur.has(row.jurisdiction)) {
      flags.push(
        makeFlag(
          "jurisdiction_missing",
          `${row.jurisdiction}: ${Math.round(row.miles).toLocaleString()} miles last quarter, none reported this quarter.`,
          "low",
          now,
        ),
      );
    }
  }

  return flags;
}

// --- Draft building ---

export interface BuiltDraft {
  payload: Record<string, unknown>;
  flags: AgentFlag[];
}

function companyPacket(company: CompanySnapshot): Record<string, unknown> {
  return {
    name: company.name,
    usdot_number: company.usdot_number ?? null,
    mc_number: company.mc_number ?? null,
    address: company.address ?? null,
    city: company.city ?? null,
    state: company.state ?? null,
    zip_code: company.zip_code ?? null,
    phone: company.phone ?? null,
    email: company.email ?? null,
  };
}

function truckPacket(trucks: TruckSnapshot[]): Record<string, unknown>[] {
  return trucks.slice(0, 200).map((t) => ({
    vin: t.vin,
    license_plate: t.license_plate,
    state: t.state,
    vehicle: `${t.year} ${t.make} ${t.model}`,
    status: t.status,
  }));
}

const CHECKLISTS: Record<Exclude<FilingJobType, "IFTA">, string[]> = {
  FORM_2290: [
    "Confirm each vehicle's taxable gross weight category — the tax depends on it and weight is not stored in PermitIQ",
    "Confirm the first-used month for any vehicle placed in service after July (prorated tax)",
    "Confirm suspended vehicles (under 5,000 miles, or 7,500 for agricultural)",
    "E-file via an IRS-authorized provider and save the stamped Schedule 1",
  ],
  IRP: [
    "Confirm the fleet vehicles and plates in this packet",
    "Distance records are attached from the most recent IFTA quarter on file — confirm they cover the IRP reporting period",
    "Confirm base-state IRP account and fleet details with the state office",
    "Submit in the base state's IRP portal and record the cab-card confirmation number",
  ],
  UCR: [
    "Confirm the fleet size (power units) matches the vehicles in this packet",
    "Pay the computed fee in the UCR registration system and record the confirmation",
  ],
  MCS_150: [
    "Verify every company field in this packet against FMCSA records (legal name, USDOT, address, phone, email)",
    "Confirm fleet size, cargo types, and operation classification are current",
    "Submit the biennial update with FMCSA and record the confirmation",
  ],
  BOC_3: [
    "Confirm a process agent is designated in every state where the carrier operates",
    "Confirm the blanket process-agent filing is active for this USDOT",
    "Record the BOC-3 confirmation from FMCSA",
  ],
};

export function buildDraft(
  filingType: FilingJobType,
  period: string,
  quarterYear: { quarter: number; year: number } | null,
  data: JobData,
  now: Date,
): BuiltDraft {
  if (filingType === "IFTA") {
    if (!quarterYear) {
      throw new Error(`IFTA draft requires a quarter/year for period ${period}`);
    }
    const result: IftaReturn = calculateIftaReturn(
      data.iftaRows,
      quarterYear.quarter,
      quarterYear.year,
    );
    return {
      payload: {
        kind: "ifta_return",
        engine: "lib/ifta.calculateIftaReturn",
        source: "ifta_mileage",
        jurisdictionRows: data.iftaRows.length,
        return: result,
      },
      flags: checkIftaAnomalies(data.iftaRows, data.priorIftaRows, now),
    };
  }

  const payload: Record<string, unknown> = {
    kind: "data_packet",
    company: companyPacket(data.company),
    trucks: truckPacket(data.trucks),
    truckCount: data.trucks.length,
    checklist: CHECKLISTS[filingType],
  };
  const flags: AgentFlag[] = [];

  if (data.fmcsa) {
    // What FMCSA has on record, for the person filing to compare.
    payload.fmcsa = {
      source: "FMCSA QCMobile carrier record",
      legalName: data.fmcsa.legalName,
      dbaName: data.fmcsa.dbaName,
      operation: data.fmcsa.operationDesc,
      powerUnits: data.fmcsa.powerUnits,
      drivers: data.fmcsa.drivers,
      mcs150Date: data.fmcsa.mcs150Date,
      mcs150MileageYear: data.fmcsa.mcs150MileageYear,
      address: data.fmcsa.address,
    };
  }

  if (filingType === "UCR") {
    // UCR periods are registration years (rules.ts); price that year.
    const registrationYear = /^\d{4}$/.test(period) ? Number(period) : undefined;
    const size = ucrFleetSize(data.trucks.length, data.fmcsa?.powerUnits, now);
    if (size.flag) flags.push(size.flag);
    const ucr = calculateUcr({
      fleetSize: size.fleetSize,
      carrierType: "motor_carrier",
      registrationYear,
      now,
    });
    payload.computed = {
      engine: "lib/calculators/ucr-calculator.calculateUcr",
      feeSource: UCR_FEE_SOURCE,
      registrationYear: ucr.registrationYear,
      feeScheduleYear: ucr.feeScheduleYear,
      fee: ucr.fee,
      bracket: ucr.bracket,
      fleetSize: size.fleetSize,
      fleetSizeSource: size.source,
      warnings: ucr.warnings,
    };
  }

  if (filingType === "FORM_2290") {
    const dueYear = Number(period);
    payload.taxYear = Number.isFinite(dueYear) ? `${dueYear}-${String(dueYear + 1).slice(2)}` : period;
    payload.notes = [
      "Amount is NOT computed: the 2290 tax is per-vehicle by taxable gross weight, which PermitIQ does not store. The checklist covers what to confirm at filing time.",
    ];
  }

  if (filingType === "IRP") {
    payload.distanceRecords = data.distanceRows;
    payload.notes = [
      "Amount is NOT computed: IRP fees are calculated by the base state from these distance records and vehicle values.",
    ];
  }

  return { payload, flags };
}
