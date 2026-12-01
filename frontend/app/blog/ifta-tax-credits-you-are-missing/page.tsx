import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, Calculator, CheckCircle2, AlertTriangle, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureInline } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "IFTA Fuel Tax Credits: Money You're Leaving on the Table | PermitIQ Fleet",
  description:
    "Most owner-operators overpay on IFTA taxes because they don't track state-by-state mileage properly. Here's how to claim every credit you're owed.",
  openGraph: {
    title: "IFTA Fuel Tax Credits: Money You're Leaving on the Table",
    description:
      "Stop overpaying on IFTA taxes. Learn how to track state-by-state fuel credits and keep more money in your pocket.",
  },
};

export default function IFTATaxCredits() {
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
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">Tax Credits</span>
            <span className="text-xs text-slate-400">8 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            IFTA Fuel Tax Credits: Money You&apos;re Leaving on the Table
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Most owner-operators overpay on IFTA taxes every quarter because they don&apos;t understand how fuel tax credits work. Here&apos;s how to claim every dollar you&apos;re owed.
          </p>

          {/* Key Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {[
              { stat: "$800–$2,400", label: "Average annual overpayment per truck" },
              { stat: "67%", label: "Of owner-operators miss credits" },
              { stat: "4 years", label: "You can amend past returns" },
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
                <p className="text-xl font-bold text-violet-600">{item.stat}</p>
                <p className="text-xs text-slate-500 mt-1">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How IFTA Credits Work</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IFTA isn&apos;t just a tax. It&apos;s a redistribution system. Every gallon of fuel you buy already has state fuel tax baked into the pump price. When you file your IFTA return, you&apos;re reconciling what you&apos;ve already paid (through fuel purchases) against what you owe (based on miles driven in each state).
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you bought more fuel in a state than your mileage there requires, that state owes you a credit. If you drove through a state but didn&apos;t buy fuel there, you owe that state tax. The net of all credits and debits across all states is what you pay or get refunded.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <DollarSign className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-800">Credits reduce your total IFTA bill</p>
                  <p className="text-xs text-green-700 mt-1">
                    When you buy fuel in a high-tax state but drive mostly in low-tax states, you&apos;re overpaying at the pump. IFTA credits refund that difference. This is money you&apos;re entitled to — you just have to file correctly to get it.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">The 5 Credits Most Truckers Miss</h2>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">1. High-Tax State Fuel Purchases</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Pennsylvania&apos;s diesel tax rate is $0.741/gallon — the highest in the country. California is $0.539. If you fill up in these states but split your miles across lower-tax states like Oklahoma ($0.19) or Virginia ($0.302), you&apos;re paying more at the pump than you owe. That difference should come back to you as a credit.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The problem is that many owner-operators don&apos;t track where they buy fuel accurately enough. They use estimates or round numbers. The result: credits they&apos;re entitled to never show up on their return.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">2. Reefer Fuel</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you run a refrigerated trailer with a separate fuel tank for the reefer unit, that fuel is generally exempt from IFTA. The reefer unit doesn&apos;t propel the vehicle — it powers the refrigeration system. Many states exclude reefer fuel from IFTA calculations entirely.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              But you need separate receipts. If the reefer and the truck share a fuel tank, or if you can&apos;t document the reefer fuel separately, you lose this exemption. Keep your reefer fuel receipts separate and labeled.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">3. PTO (Power Take-Off) Credits</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If your truck has a PTO that powers auxiliary equipment (concrete mixers, dump bed hydraulics, garbage compactors), the fuel used by the PTO is not used for highway travel. Several states allow you to deduct PTO fuel from your IFTA calculations.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You&apos;ll need to document PTO usage — either through a separate meter or by calculating fuel consumption based on PTO hours and manufacturer specs. Check your base jurisdiction&apos;s rules, as not all states handle PTO the same way.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">4. Idle Time Fuel</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              This one is tricky. Some states allow you to deduct fuel consumed during extended idling (overnight at truck stops, for example) because the engine is running but the vehicle isn&apos;t traveling. If your ELD or engine ECM tracks idle hours separately, you can calculate idle fuel consumption and potentially exclude it.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Not every state allows idle fuel deductions, and the documentation requirements are strict. But for long-haul drivers who idle 6-8 hours a night, this can add up to hundreds of gallons per quarter.
            </p>

            <h3 className="text-base font-semibold text-slate-900 mt-8 mb-3">5. Amended Returns for Past Quarters</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you&apos;ve been overpaying on IFTA for the past few years, you can file amended returns. Most jurisdictions allow amendments going back 3-4 years. If you recently switched to GPS-based mileage tracking and discovered your manual records were off, amending past returns could recover a meaningful amount.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Amended returns can trigger audits</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Filing amended returns — especially ones that significantly reduce your tax — can flag your account for review. Make sure your records are airtight before amending. GPS data and receipts matching your amendments will protect you.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How to Maximize Your Credits</h2>
            <ul className="space-y-3 mb-6">
              {[
                "Use GPS or ELD data for mileage — not estimates or trip planning software distances. Actual miles driven produce more accurate state-by-state breakdowns.",
                "Fuel strategically — buy fuel in high-tax states when you know you'll be driving mostly in low-tax states that quarter. The price difference at the pump is offset by the IFTA credit.",
                "Keep every receipt — digital photos count, but make sure the date, location, gallons, and price are legible. Missing receipts mean missing credits.",
                "Separate reefer and PTO fuel — if applicable, track these separately from day one. Retrofitting records after the fact is painful.",
                "File on time — late filings can result in forfeited credits in some jurisdictions. The penalty for late filing applies even if you're owed a refund.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">A Real Example</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Say you&apos;re based in Texas and run a regular lane to Pennsylvania. In Q1, you drove 8,000 miles in PA and 12,000 miles in TX. You bought 1,500 gallons in PA (high tax) and 500 gallons in TX (lower tax). Your fleet MPG is 6.0.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-6 text-sm">
              <p className="text-slate-700 mb-2"><strong>Pennsylvania:</strong></p>
              <p className="text-slate-600 mb-1">Taxable gallons: 8,000 ÷ 6.0 = 1,333 gal</p>
              <p className="text-slate-600 mb-1">Gallons purchased: 1,500</p>
              <p className="text-slate-600 mb-1">Net: 1,333 − 1,500 = <span className="text-green-600 font-semibold">−167 gallons (CREDIT)</span></p>
              <p className="text-slate-600 mb-4">Credit: 167 × $0.741 = <span className="text-green-600 font-semibold">$123.75 back</span></p>

              <p className="text-slate-700 mb-2"><strong>Texas:</strong></p>
              <p className="text-slate-600 mb-1">Taxable gallons: 12,000 ÷ 6.0 = 2,000 gal</p>
              <p className="text-slate-600 mb-1">Gallons purchased: 500</p>
              <p className="text-slate-600 mb-1">Net: 2,000 − 500 = <span className="text-red-600 font-semibold">+1,500 gallons (OWED)</span></p>
              <p className="text-slate-600">Tax owed: 1,500 × $0.20 = <span className="text-red-600 font-semibold">$300.00 owed</span></p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Net result: you owe $300 to Texas minus the $123.75 credit from Pennsylvania = $176.25 total. Without tracking the PA credit, you&apos;d pay $300. That&apos;s $123.75 left on the table in one quarter, from one state, on one truck. Multiply that across a year and a multi-truck fleet, and the numbers get serious.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Let PermitIQ Do the Math</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ tracks your miles and fuel purchases by state automatically, identifies every credit you&apos;re entitled to, and generates a filing-ready IFTA return. No spreadsheets, no guessing, no money left behind.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureInline source="blog-ifta-tax-credits-you-are-missing" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Find out how much you&apos;re overpaying
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ&apos;s free IFTA calculator shows your credits by state. Takes 2 minutes.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
                Calculate My Credits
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
