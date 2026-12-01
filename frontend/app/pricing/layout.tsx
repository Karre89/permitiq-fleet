import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — PermitIQ Fleet | $15, $79, $119 per Truck/Month",
  description:
    "Published pricing, no sales call. Starter $15/truck/mo, Managed $79 (we file your IFTA, IRP, UCR & 2290 — no per-filing fees), Full Service $119. New Authority Package $449 one-time. First truck free, no contracts.",
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
