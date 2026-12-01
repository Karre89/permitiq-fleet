import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, CheckCircle2, AlertTriangle, FileText, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureInline } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "IRP Registration: How Apportioned Plates Work for Trucking (2026) | PermitIQ Fleet",
  description:
    "Everything you need to know about IRP registration and apportioned plates. How it works, what it costs, how to apply, and common mistakes new carriers make.",
  openGraph: {
    title: "IRP Registration: How Apportioned Plates Work for Trucking",
    description:
      "Complete guide to IRP registration and apportioned plates. Costs, application process, and renewal requirements explained.",
  },
};

export default function IRPRegistrationGuide() {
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
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">Registration</span>
            <span className="text-xs text-slate-400">10 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            IRP Registration: How Apportioned Plates Work for Trucking
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            If you drive a commercial vehicle across state lines, you need apportioned plates through the International Registration Plan. Here&apos;s how it works, what it costs, and how to avoid common mistakes.
          </p>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What Is IRP?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The International Registration Plan (IRP) is a registration agreement between the 48 contiguous US states, the District of Columbia, and 10 Canadian provinces. It allows you to register a commercial vehicle in your base jurisdiction and legally operate it in all other member jurisdictions with a single set of plates — called apportioned plates.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Without IRP, you&apos;d need to buy separate registration plates in every state you drive through. IRP simplifies this by letting you pay one registration fee that gets divided among the states based on the miles you drive in each one.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Who Needs IRP?</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You need IRP registration if your vehicle meets both of these criteria:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Has a gross vehicle weight or registered gross vehicle weight exceeding 26,000 lbs, OR has 3 or more axles regardless of weight, OR is used in a combination that exceeds 26,000 lbs",
                "Travels in two or more IRP member jurisdictions",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If your truck only operates within one state, you don&apos;t need IRP — standard state registration is sufficient. Recreational vehicles, city pick-up and delivery vehicles, government vehicles, and buses used for personal transportation are also exempt.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How IRP Fees Are Calculated</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP fees are apportioned based on the percentage of miles you drive in each jurisdiction. Here&apos;s a simplified example:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-6 text-sm">
              <p className="text-slate-700 mb-3"><strong>Example: You drive 100,000 miles total per year</strong></p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Texas (base state): 50,000 miles (50%)</span>
                  <span className="text-slate-900 font-medium">50% of TX registration fee</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Oklahoma: 20,000 miles (20%)</span>
                  <span className="text-slate-900 font-medium">20% of OK registration fee</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Louisiana: 15,000 miles (15%)</span>
                  <span className="text-slate-900 font-medium">15% of LA registration fee</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Arkansas: 15,000 miles (15%)</span>
                  <span className="text-slate-900 font-medium">15% of AR registration fee</span>
                </div>
              </div>
              <p className="text-slate-500 text-xs mt-3">
                Each state has its own registration fee schedule based on vehicle weight. Your total IRP cost is the sum of each state&apos;s fee multiplied by your mileage percentage in that state.
              </p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              For new carriers without mileage history, you&apos;ll estimate your first-year mileage by state. After the first year, you report actual miles driven, and your fees are adjusted accordingly at renewal.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">What It Costs</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP registration costs vary widely based on three factors: the number of jurisdictions you operate in, your vehicle&apos;s gross weight, and each state&apos;s registration fee schedule.
            </p>
            <div className="space-y-3 mb-6">
              {[
                { scenario: "Single truck, 3–4 states, 80,000 lbs", range: "$500–$1,200" },
                { scenario: "Single truck, 10+ states, 80,000 lbs", range: "$1,500–$3,000" },
                { scenario: "Small fleet (3–5 trucks), multiple states", range: "$3,000–$10,000+" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-50 rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{item.scenario}</span>
                  <span className="text-sm font-semibold text-slate-900">{item.range}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              States with higher registration fees (like New York, Illinois, and Pennsylvania) increase your total IRP cost significantly if you drive substantial miles there.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">How to Apply for IRP</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Apply through your base jurisdiction&apos;s IRP office. You&apos;ll need:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "USDOT number",
                "Proof of vehicle ownership (title or lease agreement)",
                "Proof of insurance",
                "Vehicle identification number (VIN)",
                "Estimated or actual mileage by jurisdiction",
                "HVUT Form 2290 stamped receipt (for vehicles over 55,000 lbs)",
                "EIN or Social Security Number",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Processing time varies by state — some process same-day, others take 1–3 weeks. Many states now offer online IRP applications. You&apos;ll receive your apportioned plates, a cab card listing all jurisdictions you&apos;re registered in, and a weight sticker for your vehicle.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">IRP vs. Trip Permits</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you only occasionally travel to a state that&apos;s not on your IRP registration, you can buy a temporary trip permit instead of adding that state to your IRP. Trip permits typically cost $15–$50 per state for 72 hours.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Trip permits make sense for occasional or one-time trips. If you regularly operate in a state, it&apos;s cheaper to add it to your IRP registration. The break-even point is usually 3–5 trips per year — beyond that, IRP is more cost-effective.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Renewal and Mileage Reporting</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP registration renews annually. At renewal, you report your actual miles driven in each jurisdiction during the reporting period (July 1 to June 30 of the prior year for 2026 renewals). Your fees for the next year are calculated based on these actual miles.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If your mileage patterns change — say you pick up a new lane that takes you through 3 states you weren&apos;t previously registered in — you can add jurisdictions to your IRP mid-year. This is called a supplemental application.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Keep your cab card in the truck at all times</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Your cab card is proof of registration in each jurisdiction. If you&apos;re stopped at a weigh station or roadside inspection and can&apos;t produce your cab card, you can be fined and required to purchase trip permits on the spot. Many states now accept electronic cab cards on your phone or ELD, but check your state&apos;s rules.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Common IRP Mistakes</h2>
            <div className="space-y-4 mb-8">
              {[
                {
                  mistake: "Underestimating mileage in high-fee states",
                  detail: "If you underreport miles in a state, you'll owe the difference at renewal — plus potential penalties. It's better to slightly overestimate than underestimate.",
                },
                {
                  mistake: "Forgetting to add new jurisdictions",
                  detail: "If you start running a lane through a state that's not on your IRP, you're operating without registration in that state. This can result in fines and out-of-service orders.",
                },
                {
                  mistake: "Not tracking mileage properly",
                  detail: "IRP requires accurate mileage records by jurisdiction. GPS/ELD data is the best source. If you use estimates, make sure they're reasonable and defensible in case of an audit.",
                },
                {
                  mistake: "Missing the renewal deadline",
                  detail: "Operating with expired IRP registration is the same as operating without registration. Renew early — most states allow renewal 60-90 days before expiration.",
                },
              ].map((item, i) => (
                <div key={i} className="border-l-2 border-red-200 pl-4">
                  <p className="text-sm font-semibold text-slate-900">{item.mistake}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">IRP and IFTA: They Go Together</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP handles registration (where you can legally drive). IFTA handles fuel tax (what you owe for driving there). Both require state-by-state mileage tracking, so the same GPS or ELD data feeds both. If you&apos;re tracking mileage for one, you&apos;re already doing the work for the other.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ tracks your mileage by state and uses it for both IFTA returns and IRP renewal reporting. One data source, two compliance requirements handled.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureInline source="blog-irp-registration-apportioned-plates" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Track IRP, IFTA, and every deadline in one place
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ keeps your registration and filing deadlines organized. Never miss a renewal.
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
