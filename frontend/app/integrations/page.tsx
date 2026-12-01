import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowRight, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Integrations — PermitIQ Fleet | Samsara Sync & CSV Mileage Import",
  description:
    "Connect Samsara for automatic per-state mileage sync, or import a CSV mileage export from any other ELD. PermitIQ breaks it down by state and quarter and applies current IFTA tax rates.",
};

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg">
                <Truck className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                Permit<span className="text-violet-600">IQ</span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/#features" className="text-sm text-slate-600 hover:text-slate-900">Features</Link>
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">Pricing</Link>
              <Link href="/new-authority" className="text-sm text-slate-600 hover:text-slate-900">New Authority</Link>
              <Link href="/blog" className="text-sm text-slate-600 hover:text-slate-900">Blog</Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:block">Log in</Link>
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-4 font-medium">Try Free</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
          Integrations
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Integrations &amp; Mileage Import
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed mb-12">
          Your IFTA numbers are only as good as your mileage data. PermitIQ
          takes it in however you already have it:
        </p>

        <div className="space-y-6 mb-12">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center mb-4">
              <RefreshCw className="w-5 h-5 text-violet-600" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-2">
              Samsara — automatic sync
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Connect your Samsara ELD and your mileage flows in automatically,
              broken down by state and by quarter. No exports, no uploads, no
              end-of-quarter scramble.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center mb-4">
              <Upload className="w-5 h-5 text-violet-600" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-2">
              Any other ELD — CSV import
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Run Motive, Geotab, or another provider? Export your mileage
              report and upload the CSV. PermitIQ decomposes it into per-state
              miles by quarter and applies current IFTA tax rates — the same
              math, one upload a quarter.
            </p>
          </div>
        </div>

        <div className="bg-violet-50 border border-violet-100 rounded-xl p-6 mb-12">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">
            Don&apos;t see your system?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            If it can export a spreadsheet, PermitIQ can read it. Questions
            about a specific setup? Email us at{" "}
            <a
              href="mailto:support@permitiqfleet.com"
              className="font-medium text-violet-600 hover:text-violet-700"
            >
              support@permitiqfleet.com
            </a>
            .
          </p>
        </div>

        <div className="text-center">
          <Link href="/register">
            <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
              Start free — connect your mileage{" "}
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
          <p className="text-xs text-slate-400 mt-3">
            Free forever for your first truck. No credit card required.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg"><Truck className="h-3 w-3 text-white" /></div>
              <span className="text-sm font-bold text-slate-900">Permit<span className="text-violet-600">IQ</span></span>
            </div>
            <div className="flex gap-6 text-xs text-slate-400">
              <Link href="/" className="hover:text-slate-900">Home</Link>
              <Link href="/pricing" className="hover:text-slate-900">Pricing</Link>
              <Link href="/new-authority" className="hover:text-slate-900">New Authority</Link>
              <Link href="/blog" className="hover:text-slate-900">Blog</Link>
              <Link href="/terms" className="hover:text-slate-900">Terms</Link>
              <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
            </div>
            <p className="text-xs text-slate-400">
              &copy; 2026 PermitIQ Fleet · Support:{" "}
              <a href="mailto:support@permitiqfleet.com" className="hover:text-slate-900">
                support@permitiqfleet.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
