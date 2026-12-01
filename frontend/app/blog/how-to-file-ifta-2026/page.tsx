import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, FileText, CheckCircle2, AlertTriangle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureInline } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "How to File IFTA in 2026: Complete Step-by-Step Guide | PermitIQ Fleet",
  description:
    "Everything you need to know about filing your IFTA quarterly fuel tax return in 2026. Deadlines, forms, calculations, and common mistakes to avoid.",
  openGraph: {
    title: "How to File IFTA in 2026: Complete Step-by-Step Guide",
    description:
      "File your IFTA quarterly fuel tax return correctly. Deadlines, calculations, and common mistakes explained.",
  },
};

export default function HowToFileIFTA2026() {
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
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">IFTA Filing</span>
            <span className="text-xs text-slate-400">12 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            How to File IFTA in 2026: Complete Step-by-Step Guide
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Everything you need to know about filing your IFTA quarterly fuel tax return in 2026. Deadlines, forms, calculations, and common mistakes to avoid.
          </p>

          {/* Deadlines Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-violet-600" />
              <h2 className="text-base font-semibold text-slate-900">2026 IFTA Filing Deadlines</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { quarter: "Q1 (Jan–Mar)", due: "April 30, 2026" },
                { quarter: "Q2 (Apr–Jun)", due: "July 31, 2026" },
                { quarter: "Q3 (Jul–Sep)", due: "October 31, 2026" },
                { quarter: "Q4 (Oct–Dec)", due: "January 31, 2027" },
              ].map((d) => (
                <div key={d.quarter} className="flex justify-between items-center bg-white rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{d.quarter}</span>
                  <span className="text-sm font-semibold text-slate-900">{d.due}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Late filings incur penalties of $50 or 10% of the tax due (whichever is greater), plus interest at 1% per month.
            </p>
          </div>

          {/* Content */}
          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Is IFTA?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The International Fuel Tax Agreement (IFTA) is a tax collection agreement between the 48 contiguous US states and 10 Canadian provinces. If you operate a qualified motor vehicle (over 26,000 lbs or 3+ axles) across state lines, you&apos;re required to file IFTA quarterly returns reporting your fuel purchases and miles driven in each jurisdiction.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Instead of buying fuel permits at every state border, IFTA lets you pay fuel tax to your base jurisdiction and they redistribute it. You file one return, and the system handles the rest. When you buy more fuel in a state than your mileage warrants, you get a credit. When you drive through a state without buying fuel, you owe tax.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Who Needs to File IFTA?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You need an IFTA license and must file quarterly returns if your vehicle meets all three of these criteria:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Used, designed, or maintained for transportation of persons or property",
                "Has two axles and a gross vehicle weight or registered gross vehicle weight exceeding 26,000 pounds (11,797 kg), OR has three or more axles regardless of weight, OR is used in combination when the combined weight exceeds 26,000 pounds",
                "Travels in two or more IFTA member jurisdictions",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Recreational vehicles and government vehicles are exempt. Vehicles that only operate within one state don&apos;t need IFTA.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Step 1: Get Your IFTA License</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Before you can file IFTA returns, you need an IFTA license and decals from your base jurisdiction (the state where your vehicles are based or dispatched from). Apply through your state&apos;s department of motor vehicles or department of revenue.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Most states charge $5-$10 for the license and $1-$5 per set of decals. You&apos;ll receive two decals per vehicle that must be displayed on both sides of the cab. Licenses and decals are renewed annually, typically by December 31 for the following year.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Step 2: Track Your Mileage by State</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              This is where most owner-operators make mistakes. You need to track total miles driven in each state during the quarter. Acceptable methods include:
            </p>
            <ul className="space-y-2 mb-4">
              {[
                "GPS/ELD data (most accurate and preferred by auditors)",
                "Hub odometer readings at each state line crossing",
                "Trip sheets with origin, destination, route, and odometer readings",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Keep records for 4 years</p>
                  <p className="text-xs text-amber-700 mt-1">
                    IFTA requires you to maintain mileage and fuel records for 4 years from the filing date. If you&apos;re audited and can&apos;t produce records, your base jurisdiction will assess tax based on their own estimates — usually not in your favor.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Step 3: Track Your Fuel Purchases by State</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Keep every fuel receipt. Each receipt should show the date, seller name and address, number of gallons purchased, fuel type, price per gallon, and the vehicle or unit number. Credit card statements alone are not sufficient — you need the actual receipts.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Organize your receipts by state and by quarter. The state where you physically bought the fuel is what matters, not the state where the fuel card is billed to.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Step 4: Calculate Your Tax</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The IFTA tax calculation follows a specific formula for each jurisdiction:
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-6 font-mono text-sm">
              <p className="text-slate-700 mb-2"><strong>1.</strong> Total Miles ÷ Total Gallons = Fleet MPG</p>
              <p className="text-slate-700 mb-2"><strong>2.</strong> State Miles ÷ Fleet MPG = Taxable Gallons per State</p>
              <p className="text-slate-700 mb-2"><strong>3.</strong> Taxable Gallons − Gallons Purchased in State = Net Taxable Gallons</p>
              <p className="text-slate-700"><strong>4.</strong> Net Taxable Gallons × State Tax Rate = Tax Owed (or Credit)</p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If Net Taxable Gallons is negative, you bought more fuel in that state than your mileage justifies — you get a credit. If positive, you owe additional tax to that state.
            </p>

            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Each state has its own fuel tax rate, and they change quarterly. Check the IFTA Inc. website for current rates. For Q1 2026, rates range from $0.08/gallon (Alaska) to $0.67/gallon (Pennsylvania).
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Step 5: File Your Return</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              File your IFTA return with your base jurisdiction by the quarterly deadline. Most states offer online filing through their DOT or revenue department website. You&apos;ll need:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Your IFTA account number",
                "Total miles driven in all jurisdictions",
                "Miles driven in each individual jurisdiction",
                "Total gallons of fuel purchased",
                "Gallons purchased in each jurisdiction",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Even if you didn&apos;t operate during the quarter, you must still file a &quot;zero return.&quot; Failure to file results in penalties and can lead to license revocation.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Common Mistakes That Cost You Money</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  mistake: "Not tracking deadhead miles",
                  detail: "Empty miles still count toward your state mileage. If you drive 200 miles through Kansas without a load, those miles are still taxable in Kansas.",
                },
                {
                  mistake: "Using estimated mileage",
                  detail: "Auditors can tell when your numbers are rounded. Use actual odometer readings or GPS data. Estimated mileage gets flagged.",
                },
                {
                  mistake: "Missing the deadline",
                  detail: "The penalty is $50 or 10% of the tax due (whichever is greater), plus 1% monthly interest. On a $2,000 tax bill, that adds up fast.",
                },
                {
                  mistake: "Filing in the wrong base jurisdiction",
                  detail: "Your base jurisdiction is where your vehicles are based for vehicle registration and where mileage is accrued or dispatched from. Filing in the wrong state creates problems.",
                },
                {
                  mistake: "Not filing zero returns",
                  detail: "If your truck was parked all quarter, you still need to file. Three missed returns and most states will revoke your IFTA license.",
                },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-red-200 pl-4">
                  <p className="text-sm font-semibold text-slate-900">{item.mistake}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How PermitIQ Makes This Easier</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ automates the parts of IFTA filing that eat up your time. Connect your ELD or upload trip data, and the platform calculates your state-by-state mileage and fuel consumption automatically. It tracks deadlines, sends reminders before each quarter closes, and generates filing-ready reports you can submit directly to your base jurisdiction.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              No spreadsheets. No manual calculations. No missed deadlines.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureInline source="blog-how-to-file-ifta-2026" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Stop doing IFTA math by hand
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ calculates your quarterly IFTA return automatically. Free to start.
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
