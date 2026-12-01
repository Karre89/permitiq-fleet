import { Metadata } from "next";
import Link from "next/link";
import { Truck, ArrowLeft, CheckCircle2, AlertTriangle, FileText, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChecklistCaptureBox } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "Every Permit and License You Need to Start a Trucking Company (2026) | PermitIQ Fleet",
  description:
    "Complete checklist of every permit, license, and registration required to legally start a trucking company in 2026. USDOT, IFTA, IRP, UCR, BOC-3, and more.",
  openGraph: {
    title: "Every Permit and License You Need to Start a Trucking Company",
    description:
      "The complete 2026 checklist: USDOT number, operating authority, IFTA, IRP, UCR, BOC-3, insurance, and more.",
  },
};

export default function TruckingPermitsGuide() {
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
            <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">Getting Started</span>
            <span className="text-xs text-slate-400">15 min read</span>
            <span className="text-xs text-slate-400">March 3, 2026</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            Every Permit and License You Need to Start a Trucking Company in 2026
          </h1>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            The complete checklist. No fluff. Every federal and state requirement to legally put a truck on the road as a motor carrier.
          </p>

          {/* Cost Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-10">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-violet-600" />
              <h2 className="text-base font-semibold text-slate-900">Estimated Startup Costs (Federal + State)</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { item: "USDOT Number", cost: "Free" },
                { item: "Operating Authority (MC)", cost: "$300" },
                { item: "BOC-3 Process Agent", cost: "$30–$75" },
                { item: "IFTA License + Decals", cost: "$5–$20" },
                { item: "IRP Registration", cost: "$500–$3,000+" },
                { item: "UCR Registration", cost: "$176 (0–2 vehicles)" },
                { item: "Insurance (annual)", cost: "$8,000–$15,000" },
                { item: "Drug/Alcohol Testing Setup", cost: "$150–$300" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center bg-white rounded-lg border border-slate-200 px-4 py-3">
                  <span className="text-sm text-slate-600">{item.item}</span>
                  <span className="text-sm font-semibold text-slate-900">{item.cost}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Total: approximately $9,000–$19,000 depending on your state, vehicle count, and insurance quotes. IRP and insurance are the biggest costs.
            </p>
          </div>

          <div className="prose-slate max-w-none">
            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">1. USDOT Number (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Every commercial motor carrier operating in interstate commerce must have a USDOT number. This is your federal identification number — it goes on your truck, your filings, and every piece of compliance paperwork.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Apply online through the FMCSA&apos;s Unified Registration System. It&apos;s free and takes about 20 minutes. You&apos;ll need your EIN (Employer Identification Number) from the IRS, your business address, and information about your planned operations.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              As of October 2025, MC numbers have been eliminated — the USDOT number is now the sole federal identifier for all motor carriers.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">2. Operating Authority (Required for For-Hire Carriers)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              If you&apos;re hauling freight for other companies (for-hire), you need operating authority from the FMCSA. This is applied for through the same Unified Registration System. The filing fee is $300.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              There are different types of authority depending on your operations: Motor Carrier (MC) for general freight, Broker authority if you&apos;re arranging transportation, and Freight Forwarder authority. Most owner-operators need MC authority.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Your authority becomes active after a 10-day waiting period and requires proof of insurance (BMC-91) and a process agent designation (BOC-3) before it can be activated.
            </p>

            <div className="my-10">
              <ChecklistCaptureBox source="blog-permits-guide-mid" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">3. BOC-3 Process Agent Designation (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              A BOC-3 filing designates process agents in every state where you operate. A process agent is someone authorized to receive legal documents on your behalf. This is a federal requirement before your operating authority can be activated.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You can use a blanket BOC-3 service that covers all 48 states for $30–$75. Several companies offer this online and file it with the FMCSA on your behalf within 24 hours.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">4. Commercial Insurance (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You cannot activate your operating authority without proof of insurance. The minimum requirements are:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "Primary Liability: $750,000 minimum for general freight (BMC-91 filing)",
                "Cargo Insurance: $100,000 minimum (required by most brokers and shippers)",
                "Hazmat: $5,000,000 if hauling hazardous materials",
                "Physical Damage: Optional but recommended — covers your truck and trailer",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Insurance is typically the single largest startup cost. Rates for new carriers with no operating history run $8,000–$15,000+ per year for a single truck. Rates decrease after 2 years of clean operation.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">5. IFTA License and Decals (Required for Interstate)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The International Fuel Tax Agreement (IFTA) license is required if you operate a qualified motor vehicle (over 26,000 lbs or 3+ axles) across state lines. You apply through your base jurisdiction&apos;s DOT or revenue department.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You&apos;ll receive two decals per vehicle that must be displayed on both sides of the cab. The license and decals cost $5–$20 depending on your state. You must file quarterly IFTA returns reporting miles driven and fuel purchased in each state.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IFTA licenses renew annually, typically by December 31 for the following year.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">6. IRP Registration / Apportioned Plates (Required for Interstate)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The International Registration Plan (IRP) is how you register your truck to legally operate in multiple states. Instead of buying plates in every state, you get one set of apportioned plates from your base jurisdiction and pay registration fees proportional to the miles you drive in each state.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP registration is the most expensive permit on this list. Costs range from $500 to $3,000+ depending on how many states you operate in and your vehicle&apos;s weight class. You&apos;ll need to provide estimated mileage by state for your first year.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              IRP plates renew annually and require updated mileage reporting.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">7. UCR Registration (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The Unified Carrier Registration (UCR) is an annual fee paid by motor carriers, brokers, and freight forwarders operating in interstate commerce. It funds state motor carrier safety programs.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Fees are based on fleet size. For 2026, carriers with 0–2 vehicles pay $176. Register online at the UCR plan website. Failure to register can result in fines and out-of-service orders at weigh stations.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">8. Drug and Alcohol Testing Program (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Every motor carrier — even a single-truck owner-operator — must have a drug and alcohol testing program that complies with 49 CFR Part 382. This includes pre-employment testing, random testing, post-accident testing, and reasonable suspicion testing.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              You&apos;ll need to enroll with a consortium or third-party administrator (TPA) that manages your testing pool. Cost is typically $150–$300 for enrollment plus $40–$65 per test. You must also register with the FMCSA Drug and Alcohol Clearinghouse.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">9. ELD (Electronic Logging Device) (Required)</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              All CMV drivers subject to Hours of Service regulations must use an FMCSA-registered ELD. The device records driving time, on-duty time, and rest periods automatically. Paper logs are no longer accepted for most carriers.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              ELD hardware costs $100–$500 per unit plus $15–$40/month for the subscription service. Make sure your ELD is on the FMCSA&apos;s registered device list.
            </p>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">10. State-Specific Requirements</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Beyond federal requirements, your home state may require additional permits or registrations:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                "State business license or LLC/corporation registration",
                "State DOT number (some states require their own in addition to USDOT)",
                "Heavy Vehicle Use Tax (HVUT) — Form 2290, due annually for vehicles over 55,000 lbs ($100–$550 per vehicle)",
                "Oversize/overweight permits if hauling heavy or oversized loads",
                "Hazmat endorsement and permits if applicable",
                "State-specific fuel tax permits (some states aren't IFTA members — Oregon, for example, has its own weight-mile tax)",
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
                  <p className="text-sm font-medium text-amber-800">Don&apos;t start hauling before everything is active</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Operating without proper authority, insurance, or registration can result in fines up to $31,467 per violation, vehicle impoundment, and permanent marks on your safety record. Get everything in place before your first load.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">The Order to Do Everything</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Here&apos;s the recommended sequence — some steps have dependencies:
            </p>
            <div className="space-y-3 mb-8">
              {[
                "Get your EIN from the IRS (free, instant online)",
                "Form your business entity (LLC or S-Corp, state level)",
                "Apply for USDOT number (free, online)",
                "Apply for Operating Authority ($300, 10-day waiting period)",
                "File BOC-3 process agent ($30–$75)",
                "Get insurance quotes and bind a policy (BMC-91 filed by insurer)",
                "Enroll in drug/alcohol testing consortium",
                "Register in FMCSA Drug & Alcohol Clearinghouse",
                "Apply for IFTA license and decals",
                "Apply for IRP / apportioned plates",
                "Register for UCR",
                "File Form 2290 (HVUT) if applicable",
                "Install ELD and verify it's FMCSA-registered",
                "Start hauling",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-violet-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-violet-600">{i + 1}</span>
                  </div>
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">Track Every Deadline in One Place</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Once you&apos;re up and running, you&apos;ll need to track IFTA quarterly filings, IRP annual renewals, UCR registration, insurance renewals, drug testing compliance, vehicle inspections, and more. Missing any of these puts your authority at risk.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              PermitIQ tracks every permit, filing, and deadline for your fleet in one dashboard. You get reminders before anything expires and filing-ready IFTA reports every quarter.
            </p>
          </div>

          <div className="mt-10">
            <ChecklistCaptureBox source="blog-permits-guide-end" />
          </div>

          {/* CTA */}
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6 text-center mt-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Starting a trucking company? Start organized.
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              PermitIQ tracks every permit and deadline from Day 1. Free to start.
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
