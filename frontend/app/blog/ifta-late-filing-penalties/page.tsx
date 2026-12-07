import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, AlertTriangle, CheckCircle2, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureInline } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "What Happens If You File IFTA Late? Penalties, Interest & How to Fix It | PermitIQ Fleet",
  description:
    "Missed your IFTA filing deadline? Here's exactly what happens: penalties, interest charges, license revocation risks, and how to fix it fast.",
  openGraph: {
    title: "What Happens If You File IFTA Late? Penalties & How to Fix It",
    description:
      "Missed the IFTA deadline? Learn the exact penalties, interest rates, and steps to fix a late filing before it gets worse.",
  },
};

export default function IFTALateFilingPenalties() {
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
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">IFTA Filing</span>
            <span className="text-xs text-slate-400">6 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            What Happens If You File IFTA Late? Penalties, Interest & How to Fix It
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            You missed the IFTA deadline. Don&apos;t panic — but don&apos;t ignore it either. Here&apos;s exactly what happens and what to do next.
          </p>

          {/* Penalty Summary Box */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-10">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h2 className="text-base font-semibold text-slate-900">IFTA Late Filing Penalties at a Glance</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: "Late filing penalty", value: "$50 or 10% of tax due (whichever is greater)" },
                { label: "Interest rate", value: "1% per month on unpaid balance" },
                { label: "License suspension", value: "After 2-3 consecutive missed filings (varies by state)" },
                { label: "License revocation", value: "After continued non-compliance" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-start bg-white rounded-lg border border-red-100 px-4 py-3">
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <span className="text-sm font-semibold text-slate-900 text-right ml-4">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">The Immediate Penalty</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The moment your IFTA return is late, you owe a penalty of $50 or 10% of the net tax due — whichever is greater. This penalty applies per jurisdiction, meaning if you owe tax in multiple states, the penalty applies to each one separately.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Even if your return shows a net refund or zero balance, most jurisdictions still assess a flat $50 penalty for late filing. You can owe nothing in tax and still get hit with a fee just for being late.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Interest Keeps Adding Up</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              On top of the penalty, interest accrues at approximately 1% per month on any unpaid tax balance. This starts from the original due date, not from when you file late. So if you file 3 months late on a $1,000 tax bill, you&apos;re looking at:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-6 font-mono text-sm">
              <p className="text-slate-700 mb-1">Tax owed: $1,000</p>
              <p className="text-slate-700 mb-1">Late penalty (10%): $100</p>
              <p className="text-slate-700 mb-1">Interest (3 months × 1%): $30</p>
              <p className="text-slate-900 font-bold mt-2">Total: $1,130 instead of $1,000</p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The longer you wait, the more interest accumulates. There&apos;s no cap on interest charges — it keeps running until you pay.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Happens If You Keep Missing Filings</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              One late filing is a penalty and some interest. Multiple missed filings escalate quickly:
            </p>
            <div className="space-y-4 mb-8">
              {[
                {
                  stage: "1 quarter late",
                  detail: "Penalty + interest assessed. Your base jurisdiction sends a notice. File immediately and you'll just pay the penalty.",
                },
                {
                  stage: "2 quarters missed",
                  detail: "Your base jurisdiction flags your account. Some states begin suspension proceedings. You may receive a warning letter that your IFTA license is at risk.",
                },
                {
                  stage: "3+ quarters missed",
                  detail: "License revocation. Once your IFTA license is revoked, you cannot legally operate across state lines. You'll need to reapply, pay all outstanding taxes, penalties, and interest, and some states charge reinstatement fees.",
                },
                {
                  stage: "Operating without IFTA",
                  detail: "If you drive interstate without a valid IFTA license, you can be cited at weigh stations and roadside inspections. Fines range from $100-$500 per violation, and your truck can be placed out of service until you produce valid credentials.",
                },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-red-200 pl-4">
                  <p className="text-sm font-semibold text-slate-900">{item.stage}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How to Fix a Late IFTA Filing</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you&apos;re already past the deadline, here&apos;s what to do right now:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "File immediately — even if your records aren't perfect. A late filing with estimated numbers is better than no filing. You can amend later.",
                "Gather your fuel receipts and mileage records for the quarter. GPS/ELD data is ideal. If you don't have exact records, use your best estimates based on trip sheets or dispatch logs.",
                "Calculate your tax using the IFTA formula: total miles ÷ total gallons = fleet MPG, then state miles ÷ fleet MPG = taxable gallons per state.",
                "Submit through your base jurisdiction's online portal or mail the return. Pay any tax owed at the same time — the interest stops accumulating once you pay.",
                "Set up reminders for the next deadline so it doesn't happen again. Q1 2026 is due April 30, Q2 is due July 31.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Don&apos;t file a zero return if you owe tax</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Some owner-operators file a zero return to avoid the immediate tax bill, planning to amend later. This is a bad idea. If your base jurisdiction discovers the discrepancy (and they will, especially during an audit), you&apos;ll face additional penalties for filing a false return on top of the original tax, penalty, and interest.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Can You Request a Penalty Waiver?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Some jurisdictions will waive or reduce penalties for first-time late filers, especially if you have a clean compliance history. Call your base jurisdiction&apos;s IFTA office and explain the situation. Be honest — they deal with late filers every quarter.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You&apos;re more likely to get relief if you file the return before they have to chase you. Proactive late filing looks very different from a carrier who ignores notices for months.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">2026 IFTA Deadlines</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {[
                { quarter: "Q1 (Jan–Mar)", due: "April 30, 2026" },
                { quarter: "Q2 (Apr–Jun)", due: "July 31, 2026" },
                { quarter: "Q3 (Jul–Sep)", due: "October 31, 2026" },
                { quarter: "Q4 (Oct–Dec)", due: "January 31, 2027" },
              ].map((d) => (
                <div key={d.quarter} className="flex justify-between items-center bg-slate-50 rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{d.quarter}</span>
                  <span className="text-sm font-semibold text-slate-900">{d.due}</span>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Never Miss Another Deadline</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ sends automated reminders before every IFTA deadline, tracks your mileage and fuel by state, and generates filing-ready returns. You get alerts 30 days, 14 days, 7 days, and 1 day before each due date — so late filing becomes impossible.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureInline source="blog-ifta-late-filing-penalties" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Never miss an IFTA deadline again
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ sends automatic reminders and generates your IFTA return. Free to start.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
                Try PermitIQ Free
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
