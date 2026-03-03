"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Truck,
  Bell,
  FileText,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  Calculator,
  ShieldCheck,
  CalendarClock,
  Headphones,
  Plug,
  ChevronRight,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                PermitIQ <span className="font-light">Fleet</span>
              </span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <Link
                href="#solutions"
                className="text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                Solutions
              </Link>
              <Link
                href="#how-it-works"
                className="text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                How It Works
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/login"
                className="text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Link href="/register">
                <Button className="bg-white text-slate-900 hover:bg-white/90 font-semibold shadow-lg shadow-black/20 h-10 px-6">
                  Start Free Trial
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section — Full-width dark */}
      <section className="relative bg-slate-900 overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-slate-900 to-indigo-900/60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-28">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-sm text-blue-200 mb-8">
              <ShieldCheck className="w-4 h-4" />
              Trusted by fleets across 48 states
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
              Fleet compliance,
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
                fully automated.
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mb-10 leading-relaxed">
              Stop chasing deadlines and filing paperwork. PermitIQ Fleet
              automates IFTA, IRP, UCR, 2290, and every compliance filing your
              fleet needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-white text-slate-900 hover:bg-white/90 font-semibold shadow-xl shadow-black/20 h-14 px-8 text-base"
                >
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-8 text-base border-white/20 text-white hover:bg-white/10 hover:text-white"
                >
                  View Pricing
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section — Big bold numbers */}
      <section className="relative bg-slate-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: "7+", label: "Filing types automated" },
              { value: "48", label: "States covered" },
              { value: "99.9%", label: "Uptime guaranteed" },
              { value: "$0", label: "Missed deadline penalties" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-500 mt-2 font-medium uppercase tracking-wide">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions Section — 2-column cards like Solera */}
      <section id="solutions" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              One platform for every filing
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl">
              From IFTA calculations to audit defense, PermitIQ Fleet handles
              the compliance work so you can focus on running your fleet.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: Calculator,
                title: "IFTA Tax Calculator",
                stat: "Accurate to the penny",
                description:
                  "Calculate quarterly fuel tax returns with real-time IFTA tax rates across all jurisdictions. Import mileage from CSV or sync directly from your ELD.",
                color: "from-blue-600 to-blue-700",
              },
              {
                icon: FileText,
                title: "Permit & Filing Management",
                stat: "7 filing types tracked",
                description:
                  "Track IRP, UCR, HVUT 2290, MCS-150, BOC-3, and state permits in one place. We file them for you or alert you before they expire.",
                color: "from-indigo-600 to-indigo-700",
              },
              {
                icon: CalendarClock,
                title: "Deadline Intelligence",
                stat: "30/14/7/1-day alerts",
                description:
                  "Automated alerts via email and SMS so you never miss a renewal. Color-coded deadline timeline shows exactly what needs attention.",
                color: "from-violet-600 to-violet-700",
              },
              {
                icon: ShieldCheck,
                title: "Compliance Dashboard",
                stat: "Real-time fleet status",
                description:
                  "See your entire fleet's compliance health at a glance. Track authority status, insurance, permits, and registrations from one screen.",
                color: "from-slate-700 to-slate-800",
              },
              {
                icon: Plug,
                title: "ELD Integration",
                stat: "Samsara & Geotab supported",
                description:
                  "Auto-sync mileage data from your ELD provider. No more manual data entry or CSV imports. IFTA calculations happen automatically.",
                color: "from-blue-700 to-indigo-700",
              },
              {
                icon: BarChart3,
                title: "FMCSA Authority Lookup",
                stat: "Instant carrier data",
                description:
                  "Look up any carrier by DOT or MC number. Auto-populate company profiles with FMCSA data including safety ratings and authority status.",
                color: "from-slate-600 to-slate-700",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="group relative bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300"
                >
                  <div className="p-8">
                    <div
                      className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${item.color} mb-5`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm font-semibold text-blue-600 mb-3">
                      {item.stat}
                    </p>
                    <p className="text-slate-500 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="mt-5">
                      <span className="inline-flex items-center text-sm font-semibold text-blue-600 group-hover:text-blue-700 transition-colors">
                        Learn more
                        <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works — 3 steps */}
      <section
        id="how-it-works"
        className="py-24 bg-slate-900 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              How it works
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Get your fleet compliant in three simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Connect your fleet",
                description:
                  "Enter your DOT number and we auto-populate your fleet data from FMCSA. Add trucks, drivers, and connect your ELD.",
                icon: Truck,
              },
              {
                step: "02",
                title: "We track everything",
                description:
                  "PermitIQ monitors all your filing deadlines, calculates IFTA returns, and alerts you before anything expires.",
                icon: Bell,
              },
              {
                step: "03",
                title: "Stay compliant",
                description:
                  "File yourself with our tools, or let us handle it. Either way, you never miss a deadline or pay a penalty again.",
                icon: Shield,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="relative">
                  <div className="text-6xl font-bold text-white/5 mb-4">
                    {item.step}
                  </div>
                  <div className="inline-flex p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 mb-4">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {item.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Tiers Preview */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Plans for every fleet size
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              From owner-operators to 500+ truck fleets. Per-truck pricing that
              scales with you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Starter",
                price: "$15",
                subtitle: "You file, we track",
                icon: Shield,
                features: [
                  "IFTA calculator with tax rates",
                  "Deadline alerts (30/14/7/1 day)",
                  "FMCSA authority lookup",
                  "Document storage (5GB)",
                  "Email & SMS reminders",
                ],
                cta: "Start Free Trial",
                popular: false,
              },
              {
                name: "Managed",
                price: "$59",
                subtitle: "We file, you drive",
                icon: FileText,
                features: [
                  "Everything in Starter",
                  "We file IFTA quarterly returns",
                  "We file IRP, UCR & 2290",
                  "Proactive deadline management",
                  "Priority support",
                ],
                cta: "Start Free Trial",
                popular: true,
              },
              {
                name: "Full Service",
                price: "$89",
                subtitle: "Replace your compliance agent",
                icon: Headphones,
                features: [
                  "Everything in Managed",
                  "Dedicated compliance manager",
                  "Audit defense & prep",
                  "New authority setup (MC/DOT)",
                  "Phone support & Slack channel",
                ],
                cta: "Start Free Trial",
                popular: false,
              },
            ].map((tier, idx) => {
              const Icon = tier.icon;
              return (
                <div
                  key={idx}
                  className={`relative rounded-2xl border-2 p-8 transition-all duration-300 hover:shadow-xl ${
                    tier.popular
                      ? "border-blue-600 bg-blue-50/30 shadow-lg"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full">
                      Most Popular
                    </div>
                  )}
                  <div className="inline-flex p-3 rounded-xl bg-slate-100 mb-4">
                    <Icon className="w-6 h-6 text-slate-700" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {tier.name}
                  </h3>
                  <p className="text-sm text-slate-500 mb-4">{tier.subtitle}</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold text-slate-900">
                      {tier.price}
                    </span>
                    <span className="text-slate-500">/truck/mo</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {tier.features.map((feature, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-3 text-sm text-slate-600"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className="block">
                    <Button
                      className={`w-full h-12 font-semibold ${
                        tier.popular
                          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {tier.cta}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/pricing"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              Compare all features
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-indigo-900/40" />
        <div className="relative max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Stop tracking permits
            <br />
            in spreadsheets.
          </h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Join fleets across the country who trust PermitIQ Fleet to keep them
            compliant, on time, and penalty-free.
          </p>
          <Link href="/register">
            <Button
              size="lg"
              className="bg-white text-slate-900 hover:bg-white/90 font-semibold shadow-xl h-14 px-10 text-base"
            >
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <p className="text-slate-400 text-sm mt-6">
            No credit card required. 14-day free trial. Cancel anytime.
          </p>
        </div>
      </section>

      {/* Footer — Multi-column like Solera */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-slate-900 rounded-lg">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-slate-900">PermitIQ Fleet</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Trucking compliance automation for fleets of every size.
              </p>
            </div>

            {/* Solutions */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4 text-sm uppercase tracking-wide">
                Solutions
              </h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    IFTA Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    Permit Tracking
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    Deadline Alerts
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    ELD Integration
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    FMCSA Lookup
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4 text-sm uppercase tracking-wide">
                Company
              </h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li>
                  <Link href="/pricing" className="hover:text-slate-900 transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-slate-900 transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-slate-900 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4 text-sm uppercase tracking-wide">
                Support
              </h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li>
                  <Link href="/terms#contact" className="hover:text-slate-900 transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-slate-900 transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Filing Types */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4 text-sm uppercase tracking-wide">
                Filing Types
              </h4>
              <ul className="space-y-3 text-sm text-slate-500">
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    IFTA Fuel Tax
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    IRP Registration
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    UCR Filing
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    HVUT Form 2290
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-slate-900 transition-colors">
                    MCS-150 / BOC-3
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-slate-500">
              &copy; 2026 PermitIQ Fleet. All rights reserved.
            </div>
            <div className="flex gap-6 text-sm text-slate-500">
              <Link href="/terms" className="hover:text-slate-900 transition-colors">
                Terms
              </Link>
              <Link href="/terms" className="hover:text-slate-900 transition-colors">
                Privacy
              </Link>
              <Link href="/terms#contact" className="hover:text-slate-900 transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
