import Link from "next/link";
import { Button } from "@/components/ui/button";
import { plans, fileForMePrice, usd } from "@/lib/plans";
import {
  FileText,
  CheckCircle2,
  ArrowRight,
  Calculator,
  ShieldCheck,
  Mail,
  Phone,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { ChecklistCaptureBox } from "@/components/lead-capture";

/**
 * Homepage — round four, Operator-grade redesign.
 * Six sections per the approved mock: photo hero, proof strip, What We
 * Handle, How It Works + guarantee band, Founder, pricing teaser + CTA.
 * All copy is carried over verbatim from the previous homepage (the
 * guarantee band uses the /pricing guarantee wording verbatim).
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-night-base text-night-ink">
      <SiteHeader />

      {/* 1 — Hero (photo) */}
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.pexels.com/photos/11053643/pexels-photo-11053643.jpeg?auto=compress&w=1920"
          alt="Semi truck on a highway at twilight with its headlights on"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-night-base/70" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-night-base/60 border border-white/15 text-xs font-medium text-night-ink mb-6">
              <span className="w-1.5 h-1.5 bg-brand rounded-full animate-pulse" />
              Q1 2026 IFTA Filing Due April 30
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-5 leading-[1.05]">
              Stop Chasing Permits.
              <br />
              Start Running Your Fleet.
            </h1>
            <p className="text-base md:text-lg text-night-ink/80 max-w-xl mb-8 leading-relaxed">
              IFTA, IRP, UCR, 2290, MCS-150, BOC-3 — tracked, calculated, and
              filed. One dashboard for every compliance deadline your fleet faces.
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-3 mb-6">
              <Link href="/register">
                <Button className="bg-brand hover:bg-brand-hover text-night-base font-semibold h-11 px-6 text-sm rounded-md shadow-none">
                  Start free
                </Button>
              </Link>
              <Link href="/pricing">
                <span className="text-sm text-night-ink/80 hover:text-white font-medium inline-flex items-center gap-1 transition-colors h-11 leading-[2.75rem]">
                  See pricing <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
            <p className="text-xs text-night-ink/60">
              Deadline tracking is free for your whole fleet. No credit card required. Paid plans start with a 14-day free trial.
            </p>
          </div>
        </div>
      </section>

      {/* 2 — Proof strip (shown once) */}
      <section className="border-b border-night-line bg-night-base">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: "7+", label: "Filing types covered" },
              { value: "48", label: "States supported" },
              { value: "30/14/7/1", label: "Deadline alerts, days before due" },
              { value: "$0", label: "Deadline tracking for your whole fleet" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="font-display text-3xl font-extrabold text-night-ink">
                  {stat.value}
                </div>
                <div className="text-xs text-night-mute mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — What We Handle */}
      <section id="features" className="py-20 bg-night-panel">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold text-brand uppercase tracking-widest mb-3">
              Complete Compliance Suite
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink">
              More Than Just IFTA
            </h2>
            <p className="text-sm text-night-mute mt-3 max-w-lg mx-auto leading-relaxed">
              PermitIQ handles all your trucking compliance needs in one platform.
              Add these features to your plan and never worry about deadlines again.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-night-line">
            {[
              {
                icon: Calculator,
                title: "IFTA Tax Filing",
                items: [
                  "Real-time tax rate calculations",
                  "CSV & ELD mileage import",
                  "Quarterly report generation",
                  "State-by-state breakdown",
                ],
                link: "Learn more about IFTA",
                href: "/blog/how-to-file-ifta-2026",
              },
              {
                icon: FileText,
                title: "Permit & Registration",
                items: [
                  "IRP registration tracking",
                  "UCR annual filing",
                  "HVUT Form 2290",
                  "MCS-150 / BOC-3 updates",
                ],
                link: "Learn more about permits",
                href: "/blog/trucking-permits-licenses-guide",
              },
              {
                icon: ShieldCheck,
                title: "Compliance Dashboard",
                items: [
                  "FMCSA authority lookup",
                  "DOT compliance score",
                  "Expiration tracking & alerts",
                  "Audit-ready reports",
                ],
                link: "Learn more about compliance",
                href: "/integrations",
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className="py-8 md:py-2 md:px-8 first:md:pl-0 last:md:pr-0 border-t border-night-line first:border-t-0 md:border-t-0">
                  <Icon className="w-6 h-6 text-brand mb-4" />
                  <h3 className="font-display text-lg font-bold text-night-ink mb-4">
                    {card.title}
                  </h3>
                  <ul className="space-y-2.5 mb-5">
                    {card.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-night-mute"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={card.href}
                    className="text-sm font-medium text-brand hover:text-brand-hover inline-flex items-center gap-1 transition-colors"
                  >
                    {card.link} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 — How It Works + guarantee band */}
      <section id="how-it-works" className="py-20 bg-night-base">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold text-brand uppercase tracking-widest mb-3">
              Simple as 1-2-3-4
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-6">
            {[
              {
                step: "1",
                title: "Sign Up Free",
                description:
                  "Create your account. Enter your DOT number and we auto-populate your fleet data from FMCSA. That's it — 3 fields and you're in.",
              },
              {
                step: "2",
                title: "Add Your Fleet",
                description:
                  "Add trucks and drivers. Import mileage from CSV or connect your ELD. We pull in everything we can automatically.",
              },
              {
                step: "3",
                title: "We Track Everything",
                description:
                  "PermitIQ monitors every deadline — IFTA, IRP, UCR, 2290, and more. Get alerts at 30, 14, 7, and 1 day before every deadline.",
              },
              {
                step: "4",
                title: "File or Let Us File",
                description:
                  `Use our calculators to file yourself, or tap 'File For Me' and we handle the filing for a ${usd(fileForMePrice)} service fee. Government fees, where a filing has one, are passed through at cost.`,
              },
            ].map((item, idx) => (
              <div key={idx} className="text-center md:text-left">
                <div className="font-display text-4xl font-extrabold text-brand mb-3">
                  {item.step}
                </div>
                <h3 className="font-display text-base font-bold text-night-ink mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-night-mute leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/register">
              <span className="text-sm font-medium text-brand hover:text-brand-hover inline-flex items-center gap-1 transition-colors">
                Start tracking in 60 seconds <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>

          {/* Guarantee band — wording verbatim from /pricing */}
          <div className="mt-14 border border-night-line border-l-4 border-l-brand bg-night-panel rounded-md p-6 md:p-8">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-brand" />
              <h3 className="font-display text-lg font-bold text-night-ink">
                Our filing guarantee
              </h3>
            </div>
            <div className="space-y-3 text-sm text-night-mute leading-relaxed max-w-3xl">
              <p>
                If a filing we manage is late or incorrect{" "}
                <strong className="text-night-ink">because of our error</strong>,
                we cover the resulting penalties and interest — and we correct
                the filing free.
              </p>
              <p>
                Your filings are your legal responsibility, and the tax itself
                is always yours; what we guarantee is our work. If we mess it
                up, we pay for the mess.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 — Founder */}
      <section className="py-20 bg-night-panel border-y border-night-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-xs font-semibold text-brand uppercase tracking-widest mb-3">
                Meet the Founder
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink mb-5">
                Kayse Arré
              </h2>
              <div className="space-y-3 text-sm text-night-mute leading-relaxed">
                <p>
                  As an owner-operator myself, I built PermitIQ to solve real
                  problems I faced every day: compliance software that creates
                  more work than it saves.
                </p>
                <p>
                  I know what it&apos;s like to sit in a truck stop at 11pm trying to
                  figure out if your IRP is current, or whether you filed your Q3
                  IFTA on time, or if that 2290 is about to expire. I&apos;ve been
                  pulled over at a weigh station with a permit I thought was valid
                  but wasn&apos;t.
                </p>
                <p>
                  I believe technology should simplify your business, not
                  complicate it. That&apos;s why every feature we build starts with
                  real feedback from fleet managers and owner-operators like you.
                  Your voice shapes our roadmap, and your success is our mission.
                </p>
                <p>I invite you to reach out — I&apos;d love to hear from you.</p>
              </div>
            </div>
            <div className="space-y-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.pexels.com/photos/2199293/pexels-photo-2199293.jpeg?auto=compress&w=1600"
                alt="Three semi trucks on a highway at golden hour"
                className="w-full h-56 object-cover rounded-md border border-night-line"
              />
              <div className="text-sm font-semibold text-night-mute uppercase tracking-wider">
                Get in Touch
              </div>
              <a
                href="mailto:support@permitiqfleet.com"
                className="flex items-center gap-3 p-4 bg-night-base rounded-md border border-night-line hover:border-brand transition-colors"
              >
                <Mail className="w-5 h-5 text-brand" />
                <span className="text-sm text-night-ink">
                  support@permitiqfleet.com
                </span>
              </a>
              <Link href="/register" className="block">
                <Button className="w-full bg-brand hover:bg-brand-hover text-night-base text-sm h-10 font-semibold rounded-md shadow-none">
                  <Phone className="w-4 h-4 mr-2" />
                  Book a call
                </Button>
              </Link>
              <p className="text-xs text-night-mute leading-relaxed">
                PermitIQ is new, and we&apos;d rather earn reviews than print
                them. When our carriers give us words we can stand behind,
                they&apos;ll be here — with their names and companies attached.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Checklist capture — added round six (QA M3): the homepage
          previously collected no emails. Slim band between the founder
          section and the pricing teaser; the six-section structure and
          the round-4 design language are unchanged. */}
      <section className="py-16 bg-night-base">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ChecklistCaptureBox source="homepage" />
        </div>
      </section>

      {/* 6 — Pricing teaser + closing CTA */}
      <section className="py-20 bg-night-base">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold text-brand uppercase tracking-widest mb-3">
              Pricing
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink">
              Start free. Scale when you&apos;re ready.
            </h2>
            <p className="text-sm text-night-mute mt-3">
              Deadline tracking is free for your whole fleet. Upgrade when you want us to file.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <div
                key={plan.slug}
                className={`relative rounded-md border p-6 bg-night-panel ${
                  plan.popular ? "border-brand" : "border-night-line"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-6 px-3 py-0.5 bg-brand text-night-base text-xs font-semibold rounded-full">
                    Most popular
                  </div>
                )}
                <h3 className="font-display text-lg font-bold text-night-ink">
                  {plan.name}
                </h3>
                <p className="text-xs text-night-mute mb-4">{plan.tagline}</p>
                <div className="flex items-baseline gap-0.5 mb-1">
                  <span className="font-display text-4xl font-extrabold text-night-ink">
                    {usd(plan.basePrice)}
                  </span>
                  <span className="text-sm text-night-mute">/mo</span>
                </div>
                <p className="text-xs text-night-mute mb-6">
                  {plan.basePrice === 0
                    ? "Any number of trucks"
                    : `Up to ${plan.includedTrucks} trucks, then ${usd(plan.extraTruckPrice)}/mo per truck`}
                </p>
                <Link href="/register" className="block">
                  <Button
                    className={`w-full text-sm h-9 font-semibold rounded-md shadow-none ${
                      plan.popular
                        ? "bg-brand hover:bg-brand-hover text-night-base"
                        : "bg-transparent border border-night-line text-night-ink hover:border-brand hover:text-brand"
                    }`}
                  >
                    {plan.basePrice === 0 ? "Start free" : "Start free trial"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-night-mute mt-8">
            The Free plan needs no credit card. Managed and Full Service
            start with a 14-day free trial. Cancel anytime.{" "}
            <Link
              href="/pricing"
              className="font-medium text-brand hover:text-brand-hover inline-flex items-center gap-1"
            >
              See pricing <ArrowRight className="w-3 h-3" />
            </Link>
          </p>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-20 bg-night-panel border-t border-night-line">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-night-ink mb-4">
            Your Fleet Has Deadlines.
            <br />
            We Make Sure You Hit Them.
          </h2>
          <p className="text-sm text-night-mute mb-8 max-w-lg mx-auto leading-relaxed">
            Sign up in 60 seconds. Enter your DOT number. See every deadline,
            every filing, every dollar you&apos;re leaving on the table. Then decide.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register">
              <Button className="bg-brand hover:bg-brand-hover text-night-base font-semibold text-sm h-10 px-6 rounded-md shadow-none">
                Start free
              </Button>
            </Link>
            <Link href="/pricing">
              <span className="text-sm text-night-mute hover:text-night-ink font-medium inline-flex items-center gap-1 transition-colors">
                Learn more <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
