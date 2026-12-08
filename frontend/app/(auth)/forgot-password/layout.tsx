import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Your Password — PermitIQ Fleet",
  robots: { index: false },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
