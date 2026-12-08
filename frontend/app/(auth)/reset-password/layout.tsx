import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Choose a New Password — PermitIQ Fleet",
  robots: { index: false },
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
