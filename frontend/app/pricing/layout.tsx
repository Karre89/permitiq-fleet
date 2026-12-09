import type { Metadata } from "next";
import { fileForMePrice, getPlan, newAuthorityPackage, usd } from "@/lib/plans";

const managed = getPlan("managed");
const fullService = getPlan("full_service");

export const metadata: Metadata = {
  title: `Pricing | PermitIQ Fleet: Free tracking, Managed from ${usd(managed.basePrice)}/month`,
  description:
    `Published pricing, no sales call. Free deadline tracking for your whole fleet. ` +
    `Managed ${usd(managed.basePrice)}/month for up to ${managed.includedTrucks} trucks, then ${usd(managed.extraTruckPrice)} per truck: we file your IFTA, IRP, UCR, Form 2290, and MCS-150 with no per-filing fees. ` +
    `Full Service ${usd(fullService.basePrice)}/month for up to ${fullService.includedTrucks} trucks, then ${usd(fullService.extraTruckPrice)} per truck. ` +
    `File-For-Me ${usd(fileForMePrice)} per filing. New Authority Package ${usd(newAuthorityPackage.price)} one-time. No contracts.`,
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
