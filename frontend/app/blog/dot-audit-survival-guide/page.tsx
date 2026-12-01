import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, Shield, CheckCircle2, AlertTriangle, XCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureInline } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "DOT Audit Survival Guide: What to Expect and How to Prepare | PermitIQ Fleet",
  description:
    "A DOT audit doesn't have to be a nightmare. This guide covers what auditors look for, how to prepare your records, and the penalties you need to avoid.",
  openGraph: {
    title: "DOT Audit Survival Guide: What to Expect and How to Prepare",
    description:
      "Prepare for a DOT audit with confidence. What auditors look for, records to gather, and penalties explained.",
  },
};

export default function DOTAuditSurvivalGuide() {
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
              <Link href="/#features" className="text-sm text-slate-600 hover:text-slate-900">
                Features
              </Link>
              <Link href="/blog" className="text-sm text-slate-900 font-medium">
                Blog
              </Link>
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">
                Pricing
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:block">
                Log in
              </Link>
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-4 font-medium">
                  Try Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Article */}
      <article className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-violet-600 hover:text-violet-700 mb-8">
            <ArrowLeft className="w-3 h-3" />
            Back to Blog
          </Link>

          {/* Meta */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">DOT Compliance</span>
            <span className="text-xs text-slate-400">10 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            DOT Audit Survival Guide: What to Expect and How to Prepare
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            A DOT audit doesn&apos;t have to be a nightmare. This guide covers what auditors look for, how to prepare your records, and the penalties you need to avoid.
          </p>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Is a DOT Audit?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              A DOT audit (technically called a &quot;compliance review&quot;) is an examination of your motor carrier operations by the Federal Motor Carrier Safety Administration (FMCSA) or your state&apos;s DOT. The auditor reviews your records to determine whether you&apos;re complying with federal safety regulations — Hours of Service (HOS), vehicle maintenance, driver qualifications, drug and alcohol testing, and insurance requirements.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Audits can be triggered by several things: a pattern of roadside inspection violations, a serious crash, a complaint filed against your company, or simply a random selection. New carriers are often audited within their first 18 months of operation (called a &quot;New Entrant Safety Audit&quot;).
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Types of DOT Audits</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  type: "New Entrant Safety Audit",
                  detail: "Required for all new motor carriers within 18 months of receiving operating authority. Focuses on basic compliance: insurance, process agents, driver files, and vehicle maintenance records. Failure to pass can result in revocation of your operating authority.",
                },
                {
                  type: "Comprehensive Compliance Review",
                  detail: "The full audit. Covers all six BASIC categories: Unsafe Driving, HOS Compliance, Driver Fitness, Controlled Substances/Alcohol, Vehicle Maintenance, and Crash Indicator. Triggered by poor CSA scores, crashes, or complaints.",
                },
                {
                  type: "Focused Compliance Review",
                  detail: "Targets specific areas of concern. If your CSA score is high in HOS Compliance but everything else looks fine, the auditor will focus on your logs and driving records — not your drug testing program.",
                },
                {
                  type: "IFTA/IRP Audit",
                  detail: "Specifically reviews your fuel tax (IFTA) and registration (IRP) records. The auditor will verify your mileage records, fuel receipts, and tax returns. These are conducted by your base jurisdiction's revenue department, not FMCSA.",
                },
              ].map((item, i) => (
                <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-slate-900">{item.type}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Auditors Look For</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Auditors follow a structured checklist. Here are the major categories and what they expect to find:
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">Driver Qualification Files</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              Every driver must have a complete qualification file. The auditor will pull several driver files and check for:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Valid CDL with proper endorsements",
                "Medical examiner's certificate (not expired)",
                "Employment application (going back 10 years for CDL drivers)",
                "Previous employer safety performance history (3 years)",
                "Annual driving record review (MVR)",
                "Road test certificate or equivalent",
                "Annual list of violations signed by each driver",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">Hours of Service (HOS) Records</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The auditor will review your ELD data or paper logs for compliance with HOS rules. They&apos;re looking for violations like driving beyond the 11-hour limit, exceeding the 14-hour on-duty window, violating the 30-minute break rule, or exceeding 60/70-hour weekly limits.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you&apos;re using ELDs (required for most carriers since 2019), make sure your data is exportable and accessible. Auditors will ask for electronic records in a standard format.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">Vehicle Maintenance Records</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Every commercial motor vehicle must have a maintenance file that includes:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Systematic inspection, repair, and maintenance records",
                "Annual vehicle inspection reports (must be current)",
                "Driver Vehicle Inspection Reports (DVIRs) — pre-trip and post-trip",
                "Repair documentation for any defects found during inspections",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">Drug and Alcohol Testing</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Your drug and alcohol testing program must include pre-employment testing, random testing (at least 50% of drivers for drugs, 10% for alcohol annually), post-accident testing, reasonable suspicion testing, and return-to-duty testing. You need a testing policy, a testing consortium or third-party administrator (TPA), and records of all tests conducted.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">Insurance and Process Agent</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The auditor will verify that your insurance meets the minimum requirements ($750,000 for general freight, $5,000,000 for hazmat) and that you have a process agent designated in each state where you operate (Form BOC-3).
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">The Audit Process: What to Expect</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  step: "1. Notification",
                  detail: "You'll receive a letter or call from the auditor, usually 2-4 weeks before the audit date. They'll tell you what records to have ready. Do NOT ignore this notification.",
                },
                {
                  step: "2. Opening Conference",
                  detail: "The auditor arrives at your place of business (or conducts a remote audit). They'll explain the scope, timeline, and what they need. Be professional, cooperative, and organized.",
                },
                {
                  step: "3. Record Review",
                  detail: "The auditor reviews your files — typically for a sample period (6-12 months). They'll pull random driver files, random vehicle files, and random HOS records. They're looking for patterns, not perfection.",
                },
                {
                  step: "4. Interviews",
                  detail: "The auditor may interview you, your safety director, or your drivers. Answer honestly. Don't volunteer information that wasn't asked for, but never lie or withhold requested records.",
                },
                {
                  step: "5. Closing Conference",
                  detail: "The auditor presents preliminary findings. You'll have an opportunity to provide additional documentation or explain discrepancies. This is your chance to correct misunderstandings.",
                },
                {
                  step: "6. Safety Rating",
                  detail: "After the audit, you'll receive a safety rating: Satisfactory, Conditional, or Unsatisfactory. Conditional means you have deficiencies that need correcting. Unsatisfactory can result in an out-of-service order — meaning you can't operate.",
                },
              ].map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-violet-600">{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.step}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Penalties You Need to Know</h2>
            <div className="space-y-3 mb-8">
              {[
                { penalty: "Recordkeeping violations", amount: "Up to $1,895 per violation" },
                { penalty: "HOS violations", amount: "Up to $16,000 per violation" },
                { penalty: "Driver qualification violations", amount: "Up to $16,000 per violation" },
                { penalty: "Operating without authority", amount: "Up to $31,467 per violation" },
                { penalty: "Drug/alcohol testing violations", amount: "Up to $16,000 per violation" },
                { penalty: "Unsatisfactory safety rating", amount: "Out-of-service order (cannot operate)" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span className="text-sm text-slate-700">{item.penalty}</span>
                  </div>
                  <span className="text-sm font-semibold text-red-600 whitespace-nowrap ml-4">{item.amount}</span>
                </div>
              ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Pattern violations are worse than isolated ones</p>
                  <p className="text-xs text-amber-700 mt-1">
                    A single missing medical card is a minor issue. But if 4 out of 5 driver files are missing medical cards, that&apos;s a pattern of non-compliance — and the penalties escalate significantly. Auditors are trained to look for systemic problems.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How to Prepare: Your Pre-Audit Checklist</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Don&apos;t wait for the notification letter. Run a self-audit every quarter. Here&apos;s what to verify:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Every driver has a complete qualification file with no expired documents",
                "Medical certificates are current for all drivers (check expiration dates)",
                "ELD data is backed up and exportable for the past 6 months",
                "Vehicle maintenance files are up to date with current annual inspections",
                "DVIRs are being completed daily and defects are being documented and repaired",
                "Drug and alcohol testing program is active with your TPA — verify random testing is current",
                "Insurance certificate is current and meets minimum requirements",
                "BOC-3 (process agent) is filed and current",
                "IFTA and IRP registrations are current with decals displayed",
                "Operating authority is active (check SAFER at safer.fmcsa.dot.gov)",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">5 Tips from Carriers Who Passed</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  tip: "Be organized before they arrive",
                  detail: "Have all records in labeled folders — physical or digital. Nothing makes an auditor more suspicious than a box of loose papers. Organization signals that you take compliance seriously.",
                },
                {
                  tip: "Don't argue with the auditor",
                  detail: "If they cite a violation you disagree with, note it calmly and address it through the formal appeals process. Arguing during the audit accomplishes nothing and can make things worse.",
                },
                {
                  tip: "Fix problems before the closing conference",
                  detail: "If the auditor identifies a missing document during the review, and you can produce it before the closing conference, do so. Many auditors will remove findings if you can provide the documentation on the spot.",
                },
                {
                  tip: "Designate a safety contact",
                  detail: "Even if you're a one-truck operation, have one person who understands the regulations and can speak intelligently with the auditor. If that person is you, study up before the audit date.",
                },
                {
                  tip: "Do mock audits quarterly",
                  detail: "Pull your own driver files, review your own HOS data, and check your own maintenance records on a quarterly basis. The carriers that pass audits easily are the ones who audit themselves regularly.",
                },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-violet-200 pl-4">
                  <p className="text-sm font-semibold text-slate-900">{item.tip}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How PermitIQ Helps You Stay Audit-Ready</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ keeps your compliance records organized and your deadlines tracked in one dashboard. Driver qualification file checklists, vehicle inspection reminders, IFTA filing deadlines, and insurance renewal alerts — all in one place. When the audit letter arrives, you&apos;re already prepared.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureInline source="blog-dot-audit-survival-guide" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Be audit-ready before the letter arrives
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ tracks every deadline and document so you&apos;re never caught off guard. Free to start.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
                Get Started Free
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
              <div className="p-1.5 bg-slate-900 rounded-lg">
                <Truck className="h-3 w-3 text-white" />
              </div>
              <span className="text-sm font-bold text-slate-900">
                Permit<span className="text-violet-600">IQ</span>
              </span>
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
