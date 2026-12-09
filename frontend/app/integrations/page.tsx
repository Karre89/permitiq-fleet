import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Integrations — PermitIQ Fleet | Samsara Sync & CSV Mileage Import",
  description:
    "Connect Samsara for automatic per-state mileage sync, or import a CSV mileage export from any other ELD. PermitIQ breaks it down by state and quarter and applies current IFTA tax rates.",
};

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-night-base text-night-ink">
      <SiteHeader />

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-xs font-semibold text-brand uppercase tracking-widest mb-3">
          Integrations
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink mb-3">
          Integrations &amp; Mileage Import
        </h1>
        <p className="text-sm text-night-mute leading-relaxed mb-12">
          Your IFTA numbers are only as good as your mileage data. PermitIQ
          takes it in however you already have it:
        </p>

        <div className="space-y-6 mb-12">
          <div className="bg-night-panel border border-night-line rounded-md p-6">
            <div className="w-10 h-10 bg-brand/10 rounded-md flex items-center justify-center mb-4">
              <RefreshCw className="w-5 h-5 text-brand" />
            </div>
            <h2 className="font-display text-base font-bold text-night-ink mb-2">
              Samsara — automatic sync
            </h2>
            <p className="text-sm text-night-mute leading-relaxed">
              Connect your Samsara ELD and your mileage flows in automatically,
              broken down by state and by quarter. No exports, no uploads, no
              end-of-quarter scramble.
            </p>
          </div>

          <div className="bg-night-panel border border-night-line rounded-md p-6">
            <div className="w-10 h-10 bg-brand/10 rounded-md flex items-center justify-center mb-4">
              <Upload className="w-5 h-5 text-brand" />
            </div>
            <h2 className="font-display text-base font-bold text-night-ink mb-2">
              Any other ELD — CSV import
            </h2>
            <p className="text-sm text-night-mute leading-relaxed">
              Run Motive, Geotab, or another provider? Export your mileage
              report and upload the CSV. PermitIQ decomposes it into per-state
              miles by quarter and applies current IFTA tax rates — the same
              math, one upload a quarter.
            </p>
          </div>
        </div>

        <div className="bg-night-panel border border-night-line rounded-md p-6 mb-12">
          <h2 className="font-display text-sm font-bold text-night-ink mb-1">
            Don&apos;t see your system?
          </h2>
          <p className="text-sm text-night-mute leading-relaxed">
            If it can export a spreadsheet, PermitIQ can read it. Questions
            about a specific setup? Email us at{" "}
            <a
              href="mailto:support@permitiqfleet.com"
              className="font-medium text-brand hover:text-brand-hover"
            >
              support@permitiqfleet.com
            </a>
            .
          </p>
        </div>

        <div className="text-center">
          <Link href="/register">
            <Button className="bg-brand hover:bg-brand-hover text-night-base text-sm h-10 px-6 font-semibold rounded-md shadow-none">
              Start free — connect your mileage{" "}
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
          <p className="text-xs text-night-mute mt-3">
            Deadline tracking is free for your whole fleet. No credit card required.
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
