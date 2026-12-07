import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log In — PermitIQ Fleet",
  description:
    "Log in to PermitIQ Fleet to see every compliance deadline for your fleet — IFTA, IRP, UCR, 2290, MCS-150, and BOC-3, all in one dashboard.",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
