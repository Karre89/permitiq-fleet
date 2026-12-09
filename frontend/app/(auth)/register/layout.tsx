import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Your Free Account — PermitIQ Fleet",
  description:
    "Enter your DOT number and see every compliance deadline for your fleet. Deadline tracking is free for your whole fleet, no credit card required.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
