import { Metadata } from "next";
import Link from "next/link";
import {
  Truck,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPlan } from "@/lib/plans";
import { ChecklistCaptureBox } from "@/components/lead-capture";

export const metadata: Metadata = {
  title: "New Authority? Your First 90 Days of Deadlines, Handled | PermitIQ Fleet",
  description:
    "Authority granted in the last 90 days? BOC-3, UCR, IFTA, IRP, 2290 and your first quarterly filing all come due fast. PermitIQ tracks every deadline — or files for you. First truck free.",
};

const deadlines = [
  {
    item: "BOC-3",
    what: "Process-agent designation in every state you operate — a federal requirement before your authority can activate",
    when: "Before activation (if it's not filed, your authority isn't live)",
  },
  {
    item: "Insurance (BMC-91)",
    what: "Your insurer files proof of liability coverage with FMCSA — $750,000 minimum for general freight",
    when: "Must be on file for authority to activate",
  },
  {
    item: "UCR registration",
    what: "Unified Carrier Registration — the annual federal fee that funds state safety programs. 0–2 trucks pay $176 for 2026",
    when: "For the current year, before you run; renews every year by Dec 31",
  },
  {
    item: "IFTA license & decals",
    what: "Your fuel-tax license from your base state, with two decals per truck displayed on the cab",
    when: "Before your first interstate load",
  },
  {
    item: "IRP apportioned plates",
    what: "One set of plates that registers your truck in every state you run, fees split by miles per state",
    when: "Before your first interstate load",
  },
  {
    item: "Form 2290 (HVUT)",
    what: "The IRS heavy vehicle use tax for trucks 55,000 lbs and up — $100–$550 per vehicle",
    when: "By the last day of the month after your truck first hits the road",
  },
  {
    item: "Drug & alcohol program",
    what: "Enrollment in a testing consortium, FMCSA Clearinghouse registration, and a pre-employment test + Clearinghouse query for every driver — including you, if you drive",
    when: "Before a driver operates under your authority",
  },
  {
    item: "Driver qualification (DQ) files",
    what: "A file per driver: application, motor vehicle record, road test, medical certificate, prior-employer safety history checks",
    when: "Built at hiring; prior-employer checks completed within 30 days",
  },
  {
    item: "First IFTA quarterly return",
    what: "Miles and fuel by state, every quarter. Q4 2026 closes Dec 31 and the return is due Jan 31, 2027",
    when: "Every quarter: Jan 31 / Apr 30 / Jul 31 / Oct 31",
  },
  {
    item: "MCS-150 update",
    what: "Your FMCSA registration data must be refreshed on the biennial schedule tied to your DOT number — and new entrants get a safety audit in the first 12 months",
    when: "On your DOT-number schedule; audit any time in year one",
  },
];

const faqs = [
  {
    q: "I just got my grant letter. Is my authority active yet?",
    a: "Not necessarily. Your authority activates once your insurance (BMC-91) and BOC-3 are on file with FMCSA and the waiting period has run. PermitIQ checks your FMCSA record when you sign up and shows you exactly where you stand — and what's still missing.",
  },
  {
    q: "Are government fees included in the $79 / $119 price?",
    a: "No — and be suspicious of anyone who says they are. The subscription pays for tracking, preparing, and filing. Government charges (UCR fee, 2290 tax, IRP fees, IFTA tax owed) are set by the government, vary by fleet, and pass through at cost with no markup. You'll see the amount before anything is filed.",
  },
  {
    q: "If a filing is wrong, who is liable?",
    a: "Legally, filings under your DOT number are your filings — that's true with us, with a local agent, or with an accountant, and anyone who tells you different is selling something. What we control is the work: deadlines tracked automatically, returns generated from your actual mileage data, and every submission visible in your dashboard. And if a filing we manage is late or incorrect because of our error, our filing guarantee covers the resulting penalties and interest — we correct the filing free. The tax itself is always yours; our work is what we stand behind.",
  },
  {
    q: "I already filed some of this myself. Is it too late to start?",
    a: "No. Most new carriers arrive with half the stack done. Enter your DOT number, tell us what's already filed, and your calendar starts from what's actually still due.",
  },
  {
    q: "Do I need an ELD for this to work?",
    a: "No. If you run Samsara, PermitIQ syncs your mileage automatically. Any other ELD works too — import your mileage by CSV and we break it down by state and quarter. Either way, your IFTA numbers come from your real miles, not a shoebox.",
  },
  {
    q: "What does \"free first truck\" actually mean?",
    a: "Your first truck is free forever — full deadline tracking, no credit card, no trial clock. Paid pricing only starts when you add a second truck or upgrade a tier for done-for-you filing. Paid plans also come with a 14-day free trial.",
  },
  {
    q: "Can I cancel or change plans?",
    a: "Anytime. No contracts, no setup fees on subscriptions, no cancellation games. Most carriers who start with the New Authority Package continue on Managed once they're rolling — that's expected, and switching tiers is one click.",
  },
];

function SiteHeader() {
  return (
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
            <Link href="/integrations" className="text-sm text-slate-600 hover:text-slate-900">Integrations</Link>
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
  );
}

function SiteFooter() {
  return (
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
            <Link href="/integrations" className="hover:text-slate-900">Integrations</Link>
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
  );
}

export default function NewAuthorityPage() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(255,255,255,0.3) 50px, rgba(255,255,255,0.3) 52px)",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-violet-300 mb-6">
              For newly granted FMCSA authority
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
              Authority Granted. Now the Deadlines Start.
            </h1>
            <p className="text-sm md:text-base text-slate-400 max-w-2xl mb-4 leading-relaxed">
              Your grant letter was the easy part. In your first 90 days
              you&apos;re on the hook for UCR registration, an IFTA license and
              decals, apportioned IRP plates, a Form 2290, a drug &amp; alcohol
              program, driver qualification files — and your first quarterly
              IFTA return. Miss one and you&apos;re paying fines, or worse,
              parked.
            </p>
            <p className="text-sm md:text-base text-slate-400 max-w-2xl mb-8 leading-relaxed">
              PermitIQ builds your personal deadline calendar from your DOT
              number and tracks every one of them. Or hand us the keys and we
              file for you.
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-3 mb-6">
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white font-medium h-11 px-6 text-sm">
                  Start free — enter your DOT number
                </Button>
              </Link>
              <Link href="#checklist">
                <span className="text-sm text-slate-400 hover:text-white font-medium inline-flex items-center gap-1 transition-colors h-11 leading-[2.75rem]">
                  Or get the free First-90-Days Checklist{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
            <p className="text-xs text-slate-500">
              Free forever for your first truck. No credit card required. 3
              fields and you&apos;re in.
            </p>
          </div>
        </div>
      </section>

      {/* The deadline stack */}
      <section id="deadline-stack" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              The First 90 Days
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Everything that comes due in your first 90 days
            </h2>
            <p className="text-sm text-slate-500 mt-2 max-w-2xl mx-auto">
              Getting your authority made you legal to <em>apply</em> to run.
              These are the items that make you legal to <em>haul</em> — and
              keep you that way:
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    Item
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-900">
                    What it is
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-900">
                    When it&apos;s due
                  </th>
                </tr>
              </thead>
              <tbody>
                {deadlines.map((row, i) => (
                  <tr
                    key={row.item}
                    className={i % 2 === 0 ? "bg-white" : "bg-slate-50/60"}
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap align-top">
                      {row.item}
                    </td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">
                      {row.what}
                    </td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">
                      {row.when}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-sm text-slate-500 mt-6 text-center max-w-2xl mx-auto">
            That&apos;s ten separate systems, ten logins, and ten chances to
            miss a date in the same quarter you&apos;re trying to book your
            first loads.
          </p>
          <div className="text-center mt-6">
            <p className="text-sm text-slate-600 mb-3">
              PermitIQ puts every one of these on a single calendar tied to
              your DOT number.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-5 font-medium">
                Start free <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Checklist lead magnet */}
      <section id="checklist" className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Free Download
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Take the checklist with you
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              The whole first-90-days stack as a one-page PDF — print it,
              pin it in the cab, work it in order.
            </p>
          </div>
          <ChecklistCaptureBox source="new-authority" />
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              How It Works
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Three fields. Every deadline. Handled.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Enter your DOT number",
                description:
                  "We auto-populate your fleet data from FMCSA — authority status, fleet size, your compliance record. That's it, you're in.",
              },
              {
                step: "2",
                title: "See your first-90-days calendar",
                description:
                  "Every item above, dated for your grant date, your base state, and your trucks — with alerts at 30, 14, 7, and 1 day before anything expires.",
              },
              {
                step: "3",
                title: "File it yourself, or let us file",
                description:
                  "Use the calculators and file on your own, or tap File For Me and we handle the filing. On Managed and Full Service, filing is simply what we do — every quarter, every renewal.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-violet-600 text-white text-sm font-bold mb-4">
                  {item.step}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Which plan fits */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Pricing
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Most new carriers start with the $449 package. Here&apos;s why.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {[
              {
                icon: ShieldCheck,
                plan: getPlan("starter"),
                description:
                  "Deadline alerts, IFTA calculator with current tax rates, document storage, audit-ready reports. Right for you if you've run a truck before and just want the calendar and the math done for you.",
                highlight: false,
              },
              {
                icon: FileText,
                plan: getPlan("managed"),
                description:
                  "Everything in Starter, plus we file your IFTA quarterly returns, IRP, UCR, and 2290. Right for you if the paperwork stack is already costing you Saturdays.",
                highlight: false,
              },
              {
                icon: Headphones,
                plan: getPlan("full_service"),
                description:
                  "Everything in Managed, plus a dedicated compliance manager, BOC-3 filing & management, drug & alcohol program tracking & reminders, audit defense & prep, and phone support. The tier for carriers who want a named human owning their compliance.",
                highlight: true,
              },
            ].map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.plan.slug}
                  className={`rounded-xl border p-6 ${
                    tier.highlight
                      ? "border-violet-300 bg-violet-50/30 shadow-md"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="inline-flex p-2 rounded-lg bg-violet-50 mb-4">
                    <Icon className="w-5 h-5 text-violet-600" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-1">
                    {tier.plan.name} — ${tier.plan.price}/truck/mo
                  </h3>
                  <p className="text-xs text-slate-400 mb-3">
                    {tier.plan.tagline}.
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tier.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              <strong className="text-slate-900">
                Our recommendation for your first 90 days:
              </strong>{" "}
              start with the{" "}
              <strong className="text-slate-900">
                New Authority Package — $449 one-time
              </strong>{" "}
              while the setup stack is due. It covers your authority
              application, BOC-3, UCR, and IFTA/IRP account setup, configures
              your first-90-days deadline calendar, and includes your first
              90 days of Managed filings. After that, stay on{" "}
              <strong className="text-slate-900">Managed</strong> for ongoing
              filings, or step up to{" "}
              <strong className="text-slate-900">Full Service</strong> if you
              want a dedicated compliance manager and audit defense through
              your new-entrant window. No contracts, cancel or change tiers
              anytime.
            </p>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              For comparison: traditional compliance agents charge
              $110–$150 per truck per month — and commonly add ~$100 every
              time they file something for you. Standalone new-authority
              packages elsewhere run $350–$499 one-time, before the monthly
              bills start. PermitIQ&apos;s package is $449 one-time with 90
              days of filings included, and subscribers never pay per-filing
              fees after that.
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-6 font-medium">
                Start free — first truck free on every plan
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust block */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Read This First
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Who files, who pays, who answers the phone
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Read this before you hand anyone your DOT number.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Your authority stays yours
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                PermitIQ prepares and submits filings on your behalf, under
                your DOT number and your state accounts. We never file as
                ourselves, and the filed return lives in your dashboard — you
                can see exactly what was submitted, every time.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Government fees pass through at cost. Always.
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your PermitIQ subscription pays for <em>us</em>. It does not
                include government charges, and we never mark them up: the UCR
                fee, the 2290 tax itself, IRP registration fees, and any IFTA
                tax you owe for the quarter are government charges, billed at
                exactly what the government charges. Before any filing that
                carries a government fee, you&apos;ll see the amount.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Our filing guarantee
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                If a filing we manage is late or incorrect because of our
                error, we cover the resulting penalties and interest — and we
                correct the filing free. The tax itself is always yours; what
                we guarantee is our work. If we mess it up, we pay for the
                mess.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Built by a carrier, not a software company
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                PermitIQ was founded by Kayse Arré, an owner-operator who got
                tired of sitting in a truck stop at 11pm trying to figure out
                whether his IRP was current or his Q3 IFTA got filed on time —
                and of being pulled over with a permit he thought was valid but
                wasn&apos;t. Every feature in PermitIQ starts with a deadline
                that has personally cost a carrier money. If you call Full
                Service support, you&apos;re talking to people who know what a
                weigh station is.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="border border-slate-200 rounded-lg p-4"
              >
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-start gap-3 bg-slate-50 rounded-xl p-5">
            <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-slate-600">
              Half your stack already filed? No problem — your calendar starts
              from what&apos;s actually still due.{" "}
              <Link
                href="/register"
                className="font-medium text-violet-600 hover:text-violet-700"
              >
                Check what&apos;s left →
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-violet-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Your first quarter closes faster than you think.
          </h2>
          <p className="text-sm text-violet-100 mb-6 max-w-lg mx-auto leading-relaxed">
            Q4 2026 ends December 31. Your first IFTA return is due January 31.
            The carriers who get fined in their first year aren&apos;t careless
            — they&apos;re busy driving while ten deadlines quietly expire.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
            <Link href="/register">
              <Button className="bg-white text-violet-700 hover:bg-violet-50 font-medium text-sm h-10 px-6">
                Start free — enter your DOT number
              </Button>
            </Link>
            <Link href="#checklist">
              <span className="text-sm text-white/80 hover:text-white font-medium inline-flex items-center gap-1 transition-colors">
                Not ready? Get the First-90-Days Checklist{" "}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
          <p className="text-xs text-violet-200">
            Free forever for your first truck · No credit card required ·
            Cancel anytime
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
