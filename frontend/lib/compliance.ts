import type { Truck, Filing, Document } from "./supabase";
import { EXPIRATION_THRESHOLDS } from "./constants";

// Required documents for each truck to be considered compliant
export const REQUIRED_TRUCK_DOCS = [
  { type: "insurance", label: "Insurance Certificate" },
  { type: "registration", label: "Registration" },
] as const;

// Filing types tracked per truck (only scored if they exist)
export const TRACKED_FILING_TYPES = [
  "IFTA", "IRP", "UCR", "BOC3", "HVUT", "MEDICAL", "INSURANCE",
] as const;

export type ComplianceStatus = "compliant" | "warning" | "expired" | "missing";

export interface ComplianceItem {
  type: string;
  label: string;
  status: ComplianceStatus;
  expirationDate?: string;
  daysUntilExpiration?: number;
}

export interface TruckComplianceScore {
  truckId: string;
  truckLabel: string;
  score: number;
  items: ComplianceItem[];
  compliantCount: number;
  totalCount: number;
}

export interface FleetComplianceScore {
  overall: number;
  truckScores: TruckComplianceScore[];
  totalTrucks: number;
  fullyCompliant: number;
  needsAttention: number;
  critical: number;
}

function getItemStatus(expirationDate: string | undefined | null): {
  status: ComplianceStatus;
  daysUntil?: number;
} {
  if (!expirationDate) return { status: "missing" };

  const now = new Date();
  const expDate = new Date(expirationDate);
  const daysUntil = Math.ceil(
    (expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysUntil < 0) return { status: "expired", daysUntil };
  if (daysUntil <= EXPIRATION_THRESHOLDS.UPCOMING)
    return { status: "warning", daysUntil };
  return { status: "compliant", daysUntil };
}

function scoreForStatus(status: ComplianceStatus): number {
  switch (status) {
    case "compliant":
      return 1;
    case "warning":
      return 0.5;
    case "expired":
    case "missing":
      return 0;
  }
}

export function calculateTruckCompliance(
  truck: Truck,
  filings: Filing[],
  documents: Document[],
): TruckComplianceScore {
  const items: ComplianceItem[] = [];

  // Check required document types (insurance, registration)
  for (const req of REQUIRED_TRUCK_DOCS) {
    const doc = documents
      .filter((d) => d.truck_id === truck.id && d.file_type === req.type)
      .sort((a, b) => {
        if (!a.expiration_date) return 1;
        if (!b.expiration_date) return -1;
        return (
          new Date(b.expiration_date).getTime() -
          new Date(a.expiration_date).getTime()
        );
      })[0];

    const { status, daysUntil } = getItemStatus(doc?.expiration_date);
    items.push({
      type: req.type,
      label: req.label,
      status: doc ? status : "missing",
      expirationDate: doc?.expiration_date,
      daysUntilExpiration: daysUntil,
    });
  }

  // Check truck-specific filings (only penalize if they exist but are expired)
  const truckFilings = filings.filter((f) => f.truck_id === truck.id);
  for (const filingType of TRACKED_FILING_TYPES) {
    const filing = truckFilings
      .filter((f) => f.filing_type.toUpperCase() === filingType)
      .sort(
        (a, b) =>
          new Date(b.expiration_date).getTime() -
          new Date(a.expiration_date).getTime(),
      )[0];

    if (filing) {
      const { status, daysUntil } = getItemStatus(filing.expiration_date);
      items.push({
        type: filingType,
        label: filingType,
        status,
        expirationDate: filing.expiration_date,
        daysUntilExpiration: daysUntil,
      });
    }
  }

  // If truck has no items at all, give it a base score from required docs (which are "missing")
  const totalCount = items.length || 1;
  const earnedPoints = items.reduce(
    (sum, item) => sum + scoreForStatus(item.status),
    0,
  );
  const compliantCount = items.filter(
    (i) => i.status === "compliant",
  ).length;
  const score = Math.round((earnedPoints / totalCount) * 100);

  return {
    truckId: truck.id,
    truckLabel: `${truck.year} ${truck.make} ${truck.model}`,
    score,
    items,
    compliantCount,
    totalCount,
  };
}

export function calculateFleetCompliance(
  trucks: Truck[],
  filings: Filing[],
  documents: Document[],
): FleetComplianceScore {
  if (trucks.length === 0) {
    return {
      overall: 100,
      truckScores: [],
      totalTrucks: 0,
      fullyCompliant: 0,
      needsAttention: 0,
      critical: 0,
    };
  }

  const truckScores = trucks.map((t) =>
    calculateTruckCompliance(t, filings, documents),
  );
  const overall = Math.round(
    truckScores.reduce((sum, ts) => sum + ts.score, 0) / truckScores.length,
  );

  return {
    overall,
    truckScores,
    totalTrucks: trucks.length,
    fullyCompliant: truckScores.filter((ts) => ts.score >= 80).length,
    needsAttention: truckScores.filter(
      (ts) => ts.score >= 60 && ts.score < 80,
    ).length,
    critical: truckScores.filter((ts) => ts.score < 60).length,
  };
}

export function getScoreColor(score: number): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  if (score >= 80)
    return {
      bg: "bg-green-100",
      text: "text-green-700",
      border: "border-green-300",
      dot: "bg-green-500",
    };
  if (score >= 60)
    return {
      bg: "bg-yellow-100",
      text: "text-yellow-700",
      border: "border-yellow-300",
      dot: "bg-yellow-500",
    };
  return {
    bg: "bg-red-100",
    text: "text-red-700",
    border: "border-red-300",
    dot: "bg-red-500",
  };
}
