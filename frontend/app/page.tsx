"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Truck,
  FileText,
  CheckCircle2,
  ArrowRight,
  Calculator,
  ShieldCheck,
  ChevronDown,
  DollarSign,
  AlertTriangle,
  Star,
  Mail,
  Phone,
  X as XIcon,
} from "lucide-react";

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left"
      >
        <span className="text-[15px] font-semibold text-slate-900 pr-8">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <p className="pb-5 text-sm text-slate-600 leading-relaxed -mt-1">
          {answer}
        </p>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header — clean white, sticky */}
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
              <Link
                href="#features"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                How It Works
              </Link>
              <Link
                href="/pricing"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/blog"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Blog
              </Link>
              <Link
                href="#calculator"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Free Calculator
              </Link>
              <Link
                href="#faq"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                FAQ
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors hidden sm:block"
              >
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

      {/* Hero — split layout: copy left, dashboard mockup right */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        {/* Road line pattern */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(255,255,255,0.3) 50px, rgba(255,255,255,0.3) 52px)",
        }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left — copy */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-violet-300 mb-6">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                Q1 2026 IFTA Filing Due April 30
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
                Stop Chasing Permits.
                <br />
                Start Running Your Fleet.
              </h1>
              <p className="text-sm md:text-base text-slate-400 max-w-lg mb-8 leading-relaxed">
                IFTA, IRP, UCR, 2290, MCS-150, BOC-3 — tracked, calculated, and
                filed. One dashboard for every compliance deadline your fleet faces.
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-3 mb-6">
                <Link href="/register">
                  <Button className="bg-violet-600 hover:bg-violet-700 text-white font-medium h-11 px-6 text-sm">
                    Start your free trial
                  </Button>
                </Link>
                <Link href="/pricing">
                  <span className="text-sm text-slate-400 hover:text-white font-medium inline-flex items-center gap-1 transition-colors h-11 leading-[2.75rem]">
                    See pricing <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
              <p className="text-xs text-slate-500">
                Free forever for your first truck. No credit card required.
              </p>
            </div>

            {/* Right — dashboard mockup */}
            <div className="hidden lg:block">
              <div className="bg-white rounded-xl shadow-2xl shadow-black/30 overflow-hidden border border-white/10">
                {/* Fake browser bar */}
                <div className="bg-slate-100 px-4 py-2.5 flex items-center gap-2 border-b border-slate-200">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 bg-white rounded-md px-3 py-1 text-[10px] text-slate-400 text-center">
                    app.permitiq.com/dashboard
                  </div>
                </div>
                {/* Dashboard content */}
                <div className="p-5 bg-slate-50">
                  {/* Top bar */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Compliance Dashboard</div>
                      <div className="text-[10px] text-slate-400">Last updated: Mar 3, 2026</div>
                    </div>
                    <div className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-medium rounded-full">
                      98% Compliant
                    </div>
                  </div>
                  {/* Stat cards */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                      <div className="text-[10px] text-slate-400">Active Trucks</div>
                      <div className="text-lg font-bold text-slate-900">12</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                      <div className="text-[10px] text-slate-400">Due This Month</div>
                      <div className="text-lg font-bold text-amber-600">3</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                      <div className="text-[10px] text-slate-400">Filed Q1</div>
                      <div className="text-lg font-bold text-green-600">7</div>
                    </div>
                  </div>
                  {/* Filing list */}
                  <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-100">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Upcoming Deadlines</span>
                    </div>
                    {[
                      { name: "IFTA Q1 Return", date: "Apr 30", status: "In Progress", statusColor: "text-amber-600 bg-amber-50" },
                      { name: "IRP Renewal — Truck #4", date: "May 12", status: "Ready to File", statusColor: "text-violet-600 bg-violet-50" },
                      { name: "UCR Annual", date: "Jun 1", status: "Upcoming", statusColor: "text-slate-500 bg-slate-50" },
                      { name: "HVUT 2290 — Fleet", date: "Aug 31", status: "Upcoming", statusColor: "text-slate-500 bg-slate-50" },
                    ].map((item, i) => (
                      <div key={i} className="px-3 py-2 flex items-center justify-between border-b border-slate-50 last:border-0">
                        <div>
                          <div className="text-xs font-medium text-slate-900">{item.name}</div>
                          <div className="text-[10px] text-slate-400">{item.date}</div>
                        </div>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${item.statusColor}`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: "7+", label: "Filing types covered" },
              { value: "48", label: "States supported" },
              { value: "$0", label: "Setup fee" },
              { value: "24hr", label: "Average filing time" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem — pain points */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              The Problem
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Spreadsheets Don&apos;t Track
              <br />
              State Lines
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: XIcon,
                title: "Missed State Crossings",
                description:
                  "You drove through 4 states last Tuesday. Did you write down where you crossed each line and at what mile? Most drivers don't — and that's $200+ in credits, gone.",
                color: "bg-red-50 text-red-500",
              },
              {
                icon: DollarSign,
                title: "Lost Credits",
                description:
                  "You buy fuel in low-tax states and drive through high-tax states. The math should favor you — but if you can't prove the miles, you pay full price.",
                color: "bg-red-50 text-red-500",
              },
              {
                icon: AlertTriangle,
                title: "Audit Penalties",
                description:
                  "When an auditor asks for your Q2 mileage by state, all you have is a shoebox of receipts and a vague memory. Penalties start at $50 per infraction.",
                color: "bg-red-50 text-red-500",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="bg-slate-50 rounded-xl p-6">
                  <div
                    className={`inline-flex p-2 rounded-lg ${item.color} mb-3`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <p className="text-sm text-slate-500 mb-3">
              Ready to stop overpaying?
            </p>
            <Link href="/register">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-5 font-medium">
                Start your free trial
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features / Solutions */}
      <section id="features" className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Complete Compliance Suite
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              More Than Just IFTA
            </h2>
            <p className="text-sm text-slate-500 mt-2 max-w-lg mx-auto">
              PermitIQ handles all your trucking compliance needs in one platform.
              Add these features to your plan and never worry about deadlines again.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="inline-flex p-2 rounded-lg bg-violet-50 mb-4">
                    <Icon className="w-5 h-5 text-violet-600" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-3">
                    {card.title}
                  </h3>
                  <ul className="space-y-2 mb-4">
                    {card.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-slate-600"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className="text-sm font-medium text-violet-600 hover:text-violet-700 inline-flex items-center gap-1 transition-colors"
                  >
                    {card.link} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works — numbered steps like FleetCollect */}
      <section id="how-it-works" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Simple as 1-2-3-4
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                  "PermitIQ monitors every deadline — IFTA, IRP, UCR, 2290, and more. Get alerts at 90, 60, 30, and 7 days before expiration.",
              },
              {
                step: "4",
                title: "File or Let Us File",
                description:
                  "Use our calculators to file yourself, or tap 'File For Me' and we handle the entire filing for $150. One click, done.",
              },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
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

          <div className="text-center mt-10">
            <Link href="/register">
              <span className="text-sm font-medium text-violet-600 hover:text-violet-700 inline-flex items-center gap-1 transition-colors">
                Start tracking in 60 seconds <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* The PermitIQ Solution — value prop with dashboard preview */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
                The PermitIQ Solution
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                You Drive. We Count.
              </h2>
              <ul className="space-y-4 mb-6">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-slate-600">
                    <strong className="text-slate-900">Import mileage automatically.</strong> Connect your ELD or upload a CSV. We break it down by state, by quarter, automatically.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-slate-600">
                    <strong className="text-slate-900">Real-time IFTA calculations.</strong> See exactly what you owe or what credits you&apos;re owed. Updated with Q1 2026 tax rates.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-slate-600">
                    <strong className="text-slate-900">One-click quarterly reports.</strong> Generate your IFTA return as a PDF you can hand straight to your accountant or file yourself.
                  </p>
                </li>
              </ul>
              <Link href="/register">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-5 font-medium">
                  See what you&apos;re owed
                </Button>
              </Link>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="text-center mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  IFTA Quarterly Report
                </h3>
                <p className="text-xs text-slate-400">Q1 2026 — Sample</p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">Texas</span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-slate-900">
                      4,120 mi
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      185.6 gal
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">Oklahoma</span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-slate-900">
                      1,470 mi
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      0 gal
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">Kansas</span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-slate-900">
                      410 mi
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      47.2 gal
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-600">California</span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-slate-900">
                      860 mi
                    </span>
                    <span className="text-xs text-slate-400 ml-3">
                      131.0 gal
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-900">
                  Net Tax Owed
                </span>
                <span className="text-lg font-bold text-green-600">
                  -$347.12
                </span>
              </div>
              <p className="text-xs text-center text-slate-400 mt-2">
                Credit — you overpaid fuel taxes this quarter
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Free Tool — IFTA Calculator CTA */}
      <section id="calculator" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-base font-bold text-slate-900 mb-1">
                IFTA Tax Calculator
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Q1 2026 Tax Rates Applied
              </p>
              <div className="space-y-3 mb-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                      State/Prov
                    </label>
                    <div className="mt-1 h-9 bg-slate-50 rounded-lg border border-slate-200 flex items-center px-3 text-sm text-slate-700">
                      Texas
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                      Total Miles
                    </label>
                    <div className="mt-1 h-9 bg-slate-50 rounded-lg border border-slate-200 flex items-center px-3 text-sm text-slate-400">
                      0
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                      Fuel (Gal)
                    </label>
                    <div className="mt-1 h-9 bg-slate-50 rounded-lg border border-slate-200 flex items-center px-3 text-sm text-slate-400">
                      0
                    </div>
                  </div>
                </div>
                <button className="text-sm text-violet-600 font-medium">
                  + Add Another State
                </button>
              </div>
              <Link href="/register" className="block">
                <Button className="w-full bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 font-medium">
                  Calculate Tax Estimate
                </Button>
              </Link>
            </div>
            <div>
              <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
                Free Tool
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
                IFTA Tax Calculator
              </h2>
              <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                Estimate your quarterly IFTA fuel tax liability in seconds. Enter
                your miles and fuel purchases by state to see what you owe — or
                what credits you&apos;re due.
              </p>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                  <strong>Q1 2026 rates</strong> — Uses official IFTA tax rates
                  effective January 1, 2026
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                  <strong>Auto-calculates MPG</strong> — Your fleet MPG is
                  computed automatically from total miles / total fuel
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                  <strong>See credits instantly</strong> — Red means you owe tax,
                  green means you get a credit back
                </li>
              </ul>
              <p className="text-xs text-slate-400">
                Tired of manual calculations? Let PermitIQ track automatically.
              </p>
              <Link href="/register">
                <Button className="mt-3 bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-5 font-medium">
                  Start your free trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Owner-Operators Love It
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Join carriers who&apos;ve stopped overpaying on IFTA taxes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote:
                  "I used to spend hours every quarter on IFTA paperwork. Now I just tap start, drive, and tap stop. Got a $3,100 credit last quarter I would have missed.",
                name: "Marcus Williams",
                title: "Owner-Operator, Texas",
                stars: 5,
              },
              {
                quote:
                  "Before PermitIQ, I'd spend Saturday mornings recording IFTA every quarter. Now my drivers tap start, tap stop, and export the report in 30 seconds. Q3 took me 4 minutes total.",
                name: "Elena Rodriguez",
                title: "Fleet Owner, Arizona",
                stars: 5,
              },
              {
                quote:
                  "Simple as it gets. I'm not tech-savvy but I figured this out in 5 minutes. Best $19 I spend every month.",
                name: "Bobby Jackson",
                title: "Owner-Operator, Oklahoma",
                stars: 5,
              },
            ].map((testimonial, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 p-6"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: testimonial.stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-slate-400">{testimonial.title}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/register">
              <span className="text-sm font-medium text-violet-600 hover:text-violet-700 inline-flex items-center gap-1 transition-colors">
                Join them today <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
              Pricing
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Start free. Scale when you&apos;re ready.
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Free forever for your first truck. Upgrade as your fleet grows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Starter",
                price: "$15",
                period: "/truck/mo",
                description: "You file, we track",
                features: [
                  "IFTA calculator with tax rates",
                  "Deadline alerts (email & SMS)",
                  "FMCSA authority lookup",
                  "Document upload & storage",
                  "Audit-ready reports",
                ],
                cta: "Start free trial",
                popular: false,
              },
              {
                name: "Managed",
                price: "$59",
                period: "/truck/mo",
                description: "We file, you drive",
                features: [
                  "Everything in Starter",
                  "We file IFTA quarterly returns",
                  "We file IRP, UCR & 2290",
                  "Proactive deadline management",
                  "Priority support",
                ],
                cta: "Start free trial",
                popular: true,
              },
              {
                name: "Full Service",
                price: "$89",
                period: "/truck/mo",
                description: "Replace your compliance agent",
                features: [
                  "Everything in Managed",
                  "Dedicated compliance manager",
                  "Audit defense & prep",
                  "New authority setup",
                  "Phone support",
                ],
                cta: "Start free trial",
                popular: false,
              },
            ].map((tier, idx) => (
              <div
                key={idx}
                className={`relative rounded-xl border p-6 transition-all ${
                  tier.popular
                    ? "border-violet-300 bg-violet-50/30 shadow-md"
                    : "border-slate-200 bg-white"
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-violet-600 text-white text-xs font-medium rounded-full">
                    Most popular
                  </div>
                )}
                <h3 className="text-base font-semibold text-slate-900">
                  {tier.name}
                </h3>
                <p className="text-xs text-slate-400 mb-3">{tier.description}</p>
                <div className="flex items-baseline gap-0.5 mb-4">
                  <span className="text-3xl font-bold text-slate-900">
                    {tier.price}
                  </span>
                  <span className="text-sm text-slate-400">{tier.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {tier.features.map((feature, fIdx) => (
                    <li
                      key={fIdx}
                      className="flex items-center gap-2 text-sm text-slate-600"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="block">
                  <Button
                    className={`w-full text-sm h-9 font-medium ${
                      tier.popular
                        ? "bg-violet-600 hover:bg-violet-700 text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {tier.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            All plans include a 14-day free trial. No credit card required.
            Cancel anytime.
          </p>
        </div>
      </section>

      {/* Founder Story */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-xs font-medium text-violet-600 uppercase tracking-wider mb-2">
                Meet the Founder
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Kayse Arré
              </h2>
              <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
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
              <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                Get in Touch
              </div>
              <a
                href="mailto:support@permitiq.com"
                className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <Mail className="w-5 h-5 text-violet-600" />
                <span className="text-sm text-slate-700">
                  support@permitiq.com
                </span>
              </a>
              <Link
                href="/register"
                className="block"
              >
                <Button className="w-full bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 font-medium">
                  <Phone className="w-4 h-4 mr-2" />
                  Book a call
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div>
            <FAQItem
              question="What is IFTA?"
              answer="IFTA (International Fuel Tax Agreement) is a tax agreement between US states and Canadian provinces that simplifies fuel tax reporting for commercial vehicles traveling across jurisdictions. Instead of filing with each state, you file one quarterly report and either pay taxes owed or receive credits for taxes already paid at the pump."
            />
            <FAQItem
              question="How does PermitIQ calculate my IFTA taxes?"
              answer="You enter your miles driven and fuel purchased in each state. PermitIQ applies the current official IFTA tax rates (updated quarterly), calculates your fleet MPG, and determines exactly what you owe or what credits you're due for each jurisdiction. The math is done instantly — no spreadsheets required."
            />
            <FAQItem
              question="Is the data accurate enough for IFTA audits?"
              answer="Yes. PermitIQ generates complete quarterly reports including state-by-state breakdowns of miles driven, fuel purchased, tax rates applied, and net amounts. These reports are formatted to meet IFTA audit requirements. We store complete trip records including timestamps so auditors can verify."
            />
            <FAQItem
              question="What states and provinces are supported?"
              answer="PermitIQ supports all 48 contiguous US states and 10 Canadian provinces that participate in IFTA. Our system automatically calculates tax rates based on current jurisdiction rates."
            />
            <FAQItem
              question="How do I file my IFTA report?"
              answer="PermitIQ generates a complete quarterly IFTA report showing miles driven and fuel purchased in each jurisdiction, plus your tax credits and debits. You can export this report and submit it to your base jurisdiction, or give it to your accountant to file on your behalf. On our Managed plan, we file it for you."
            />
            <FAQItem
              question="What is the 'File For Me' service?"
              answer="For $150 per filing, we handle the entire process. You tap the 'File For Me' button, we prepare and submit your filing to the appropriate agency, and you get a confirmation when it's done. Available for IFTA, IRP, UCR, HVUT 2290, and MCS-150."
            />
            <FAQItem
              question="Can I import mileage from my ELD?"
              answer="Yes. PermitIQ supports CSV import from any ELD provider. Direct integrations with Samsara and Geotab are coming soon. Upload your mileage export and we'll automatically break it down by state for IFTA calculations."
            />
            <FAQItem
              question="What happens if I miss a deadline?"
              answer="That's exactly what PermitIQ prevents. We send alerts at 90, 60, 30, 14, 7, and 1 day before every deadline — via email and SMS. If you're on our Managed or Full Service plan, we proactively file before deadlines so you never have to worry."
            />
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-slate-500 mb-3">
              Ready to simplify compliance?
            </p>
            <Link href="/register">
              <span className="text-sm font-medium text-violet-600 hover:text-violet-700">
                Start free
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA — purple background like FleetCollect */}
      <section className="py-16 bg-violet-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Your Fleet Has Deadlines.
            <br />
            We Make Sure You Hit Them.
          </h2>
          <p className="text-sm text-violet-100 mb-6 max-w-lg mx-auto">
            Sign up in 60 seconds. Enter your DOT number. See every deadline,
            every filing, every dollar you&apos;re leaving on the table. Then decide.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register">
              <Button className="bg-white text-violet-700 hover:bg-violet-50 font-medium text-sm h-10 px-6">
                Start free trial
              </Button>
            </Link>
            <Link href="/pricing">
              <span className="text-sm text-white/80 hover:text-white font-medium inline-flex items-center gap-1 transition-colors">
                Learn more <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer — rich columns like FleetCollect */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-slate-900 rounded-lg">
                  <Truck className="h-4 w-4 text-white" />
                </div>
                <span className="text-base font-bold text-slate-900">
                  Permit<span className="text-violet-600">IQ</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Trucking compliance automation for fleets of every size.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>
                  <Link href="#features" className="hover:text-slate-900 transition-colors">
                    IFTA Filing
                  </Link>
                </li>
                <li>
                  <Link href="#features" className="hover:text-slate-900 transition-colors">
                    Permit Tracking
                  </Link>
                </li>
                <li>
                  <Link href="#features" className="hover:text-slate-900 transition-colors">
                    Compliance Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-slate-900 transition-colors">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Account
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>
                  <Link href="/login" className="hover:text-slate-900 transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Company
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>
                  <Link href="/blog" className="hover:text-slate-900 transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="mailto:support@permitiq.com" className="hover:text-slate-900 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>
                  <Link href="/terms" className="hover:text-slate-900 transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-slate-900 transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 mt-10 pt-6">
            <p className="text-xs text-slate-400 text-center">
              &copy; 2026 PermitIQ Fleet. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
