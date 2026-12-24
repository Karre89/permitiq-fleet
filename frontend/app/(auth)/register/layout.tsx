import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Your Free Account — PermitIQ Fleet",
  description:
    "Enter your DOT number and see every compliance deadline for your fleet. Your first truck is free forever: full deadline tracking, no credit card, no time limit.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
