import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, CheckCircle2, AlertTriangle, XCircle, Shield, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureBox } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "New Entrant Safety Audit: What Every New Carrier Needs to Know (2026) | PermitIQ Fleet",
  description:
    "Every new motor carrier gets a safety audit within 18 months. Here's what FMCSA inspectors check, how to prepare, and what happens if you fail.",
  openGraph: {
    title: "New Entrant Safety Audit: What Every New Carrier Needs to Know",
    description:
      "Your first DOT safety audit is coming. Learn what inspectors check and how to pass on the first try.",
  },
};

export default function NewEntrantSafetyAudit() {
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
              <Link href="/blog" className="text-sm text-slate-900 font-medium">Blog</Link>
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">Pricing</Link>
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

      {/* Article */}
      <article className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-violet-600 hover:text-violet-700 mb-8">
            <ArrowLeft className="w-3 h-3" /> Back to Blog
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">DOT Compliance</span>
            <span className="text-xs text-slate-400">9 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            New Entrant Safety Audit: What Every New Carrier Needs to Know
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            If you just got your operating authority, a safety audit is coming. It&apos;s not optional. Here&apos;s exactly what the FMCSA checks and how to pass on the first try.
          </p>

          {/* Key Facts Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-violet-600" />
              <h2 className="text-base font-semibold text-slate-900">New Entrant Audit: Key Facts</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "When it happens", value: "Within 18 months of getting authority" },
                { label: "Who conducts it", value: "FMCSA or state DOT" },
                { label: "Cost to you", value: "Free (government-conducted)" },
                { label: "What happens if you fail", value: "Operating authority revoked" },
                { label: "Can you reschedule?", value: "Limited — contact auditor early" },
                { label: "How long it takes", value: "2–4 hours typically" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-start bg-white rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <span className="text-sm font-semibold text-slate-900 text-right ml-4">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Is the New Entrant Safety Audit?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Every motor carrier that receives new operating authority from the FMCSA is placed in a &quot;New Entrant&quot; monitoring period for the first 18 months. During this period, the FMCSA or a designated state agency will conduct a safety audit to verify that you&apos;re complying with the basic safety requirements.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              This isn&apos;t a full compliance review — it&apos;s a focused check on the fundamentals. Think of it as the FMCSA making sure you actually have the systems in place to operate safely before granting permanent authority.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The audit can happen at your place of business (in-person) or remotely, depending on your jurisdiction. Many audits are now conducted via video call or document upload, especially for small carriers.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What the Auditor Checks</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The new entrant safety audit covers six core areas. The auditor will verify that you have adequate systems in place for each:
            </p>

            <div className="space-y-6 mb-8">
              {[
                {
                  area: "1. Driver Qualification",
                  checks: [
                    "Complete driver qualification file for each driver",
                    "Valid CDL with proper endorsements",
                    "Current medical examiner's certificate (not expired)",
                    "Employment application (10-year history for CDL drivers)",
                    "Annual MVR (motor vehicle record) review",
                    "Previous employer safety investigation (3 years)",
                  ],
                },
                {
                  area: "2. Hours of Service (HOS)",
                  checks: [
                    "ELD installed and functioning (or valid exemption)",
                    "Records of duty status for the past 7 days minimum",
                    "Supporting documents (fuel receipts, dispatch records) that match ELD data",
                    "Evidence of HOS compliance (11-hour driving limit, 14-hour window, 30-min breaks)",
                  ],
                },
                {
                  area: "3. Vehicle Maintenance",
                  checks: [
                    "Systematic inspection, repair, and maintenance program",
                    "Current annual vehicle inspection for each vehicle",
                    "Driver Vehicle Inspection Reports (DVIRs) — pre-trip and post-trip",
                    "Documentation that defects found in inspections were repaired",
                  ],
                },
                {
                  area: "4. Drug and Alcohol Testing",
                  checks: [
                    "Active enrollment with a drug and alcohol testing consortium/TPA",
                    "Pre-employment drug test results on file",
                    "Random testing program in place (50% drugs, 10% alcohol annually)",
                    "Written drug and alcohol policy",
                    "Registration in FMCSA Drug & Alcohol Clearinghouse",
                  ],
                },
                {
                  area: "5. Insurance",
                  checks: [
                    "Active insurance meeting minimum requirements ($750K liability for general freight)",
                    "BMC-91 or BMC-91X on file with FMCSA",
                    "Insurance certificate matches operating authority",
                  ],
                },
                {
                  area: "6. General Compliance",
                  checks: [
                    "USDOT number displayed on vehicles (both sides, legible)",
                    "BOC-3 process agent designation on file",
                    "UCR registration current",
                    "Accident register maintained (if applicable)",
                  ],
                },
              ].map((section, i) => (
                <div key={i}>
                  <h3 className="text-base font-semibold text-slate-900 mb-3">{section.area}</h3>
                  <ul className="space-y-2">
                    {section.checks.map((check, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        <span className="text-sm text-slate-600">{check}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Happens If You Fail?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If the auditor finds that you don&apos;t have adequate safety management systems in place, you&apos;ll fail the audit. The consequences escalate:
            </p>
            <div className="space-y-3 mb-8">
              {[
                { result: "Conditional pass", detail: "You have deficiencies but they're correctable. You'll be given a timeframe (usually 30-60 days) to fix the issues and provide documentation. A follow-up review may be conducted." },
                { result: "Fail", detail: "Serious deficiencies found. FMCSA initiates proceedings to revoke your operating authority. You'll receive a notice with a deadline to either fix the issues or cease operations." },
                { result: "Authority revoked", detail: "If you don't correct the deficiencies within the specified timeframe, your operating authority is revoked. You cannot legally operate as a for-hire carrier. To resume, you'd need to reapply for authority and go through the new entrant process again — from scratch." },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-lg p-4">
                  <XCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.result}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">The #1 reason new carriers fail</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Missing or incomplete driver qualification files. The auditor pulls your driver files and checks for the required documents. If your medical certificates are expired, employment applications are missing, or you don&apos;t have previous employer safety investigations on file, that&apos;s an immediate deficiency. This is the easiest thing to fix — and the most commonly missed.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How to Prepare: Your Pre-Audit Checklist</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Don&apos;t wait for the audit notification. Start building your compliance files from Day 1. Here&apos;s what to have ready:
            </p>
            <div className="space-y-3 mb-8">
              {[
                "Build a complete driver qualification file for every driver (including yourself if you drive)",
                "Verify all medical certificates are current — check expiration dates",
                "Install and test your ELD — make sure it's on the FMCSA registered device list",
                "Set up your drug and alcohol testing program with a consortium/TPA",
                "Register in the FMCSA Drug & Alcohol Clearinghouse",
                "Complete pre-employment drug testing for every driver before they drive",
                "Create a vehicle maintenance file for each truck and trailer",
                "Schedule and complete annual vehicle inspections",
                "Start doing daily DVIRs (pre-trip and post-trip inspections) and keep the records",
                "Verify your insurance is active and your BMC-91 is on file with FMCSA",
                "Confirm your USDOT number is displayed on both sides of every vehicle",
                "File your BOC-3 and verify it's active",
                "Register for UCR for the current year",
                "Write a drug and alcohol testing policy and give copies to all drivers",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-violet-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-violet-600">{i + 1}</span>
                  </div>
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Tips From Carriers Who Passed First Try</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  tip: "Start your files before your first load",
                  detail: "The moment you get your authority, start building your driver qualification files and vehicle maintenance records. Don't wait until the audit notice arrives — by then it's a scramble.",
                },
                {
                  tip: "Use a checklist, not your memory",
                  detail: "Driver qualification files require 8+ documents per driver. Vehicle files need maintenance records, inspection reports, and DVIRs. Use a physical or digital checklist for each file so nothing gets missed.",
                },
                {
                  tip: "Keep everything in one place",
                  detail: "Physical folders per driver and per vehicle, or a digital system that organizes everything. When the auditor asks for a document, you should be able to produce it in under 2 minutes.",
                },
                {
                  tip: "Do a self-audit at 6 months",
                  detail: "Halfway through your new entrant period, review all your files as if you were the auditor. Are medical certs current? Are DVIRs being done daily? Is your random testing schedule on track?",
                },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-violet-200 pl-4">
                  <p className="text-sm font-semibold text-slate-900">{item.tip}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">After You Pass</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Once you pass the new entrant safety audit, you&apos;re out of the monitoring period and your operating authority becomes permanent (as long as you maintain compliance). You won&apos;t get another scheduled audit unless your CSA scores trigger a compliance review or you have a reportable crash.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              But &quot;permanent&quot; doesn&apos;t mean &quot;set it and forget it.&quot; You still need to maintain all the same records, keep your testing program active, and file your IFTA and IRP on time. The compliance requirements don&apos;t go away — they just stop being monitored as closely.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Stay Audit-Ready With PermitIQ</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ gives new carriers a compliance dashboard from Day 1. Track driver qualification file completeness, vehicle inspection dates, insurance renewals, IFTA deadlines, and IRP renewals — all in one place. Get alerts before anything expires so you&apos;re always audit-ready.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureBox source="blog-new-entrant-end" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              New carrier? Get organized before the audit
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ tracks every compliance requirement from your first day of operations. Free to start.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
                Start Free
              </Button>
            </Link>
          </div>
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-900 rounded-lg"><Truck className="h-3 w-3 text-white" /></div>
              <span className="text-sm font-bold text-slate-900">Permit<span className="text-violet-600">IQ</span></span>
            </div>
            <div className="flex gap-6 text-xs text-slate-400">
              <Link href="/" className="hover:text-slate-900">Home</Link>
              <Link href="/pricing" className="hover:text-slate-900">Pricing</Link>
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
