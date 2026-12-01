"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Shield, ArrowRight, Zap, Users, FileText, Headphones } from "lucide-react";
import { plans, annualPrice, newAuthorityPackage, fileForMePrice, fileForMeMenu } from "@/lib/plans";

/** Page-local presentation per plan slug (data lives in lib/plans.ts). */
const planStyles: Record<string, { icon: any; color: string }> = {
  starter: { icon: Shield, color: "blue" },
  managed: { icon: FileText, color: "indigo" },
  full_service: { icon: Headphones, color: "purple" },
};

const PricingPage = () => {
  const [truckCount, setTruckCount] = useState(10);

  const getColorClasses = (color: string) => {
    const classes: Record<string, { icon: string; badge: string; button: string; border: string; ring: string }> = {
      blue: {
        icon: "from-blue-500 to-blue-600",
        badge: "bg-blue-100 text-blue-700 border-blue-200",
        button: "bg-blue-600 hover:bg-blue-700",
        border: "border-blue-200",
        ring: "ring-2 ring-blue-500 ring-offset-2",
      },
      indigo: {
        icon: "from-indigo-500 to-indigo-600",
        badge: "bg-indigo-100 text-indigo-700 border-indigo-200",
        button: "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700",
        border: "border-indigo-300",
        ring: "ring-2 ring-indigo-500 ring-offset-2",
      },
      purple: {
        icon: "from-purple-500 to-purple-600",
        badge: "bg-purple-100 text-purple-700 border-purple-200",
        button: "bg-purple-600 hover:bg-purple-700",
        border: "border-purple-200",
        ring: "ring-2 ring-purple-500 ring-offset-2",
      },
    };
    return classes[color] || classes.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">PermitIQ Fleet</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-100 text-blue-700 border-blue-200">
            <Zap className="w-3 h-3 mr-1" />
            14-day free trial &bull; No credit card required
          </Badge>
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            Compliance agents charge $110-150/truck.
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Get the same coverage starting at $15/truck/month. Pick how much help you need.
          </p>
        </div>

        {/* Fleet Size Calculator */}
        <div className="max-w-2xl mx-auto mb-16">
          <Card className="shadow-xl border-blue-200">
            <CardContent className="pt-6 pb-8 px-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="font-semibold text-slate-900">Fleet Size Calculator</span>
                </div>
                <span className="text-sm text-slate-500">{truckCount} truck{truckCount !== 1 ? "s" : ""}</span>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600">How many trucks?</span>
                  <span className="text-2xl font-bold text-slate-900">{truckCount}</span>
                </div>
                <input
                  type="range"
                  value={truckCount}
                  onChange={(e) => setTruckCount(Number(e.target.value))}
                  min={1}
                  max={200}
                  step={1}
                  className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between mt-1 text-xs text-slate-400">
                  <span>1</span>
                  <span>50</span>
                  <span>100</span>
                  <span>150</span>
                  <span>200</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const monthly = truckCount * plan.price;
                  return (
                    <div key={plan.slug} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 text-center">
                      <p className="text-xs text-slate-500 font-medium">{plan.name}</p>
                      <p className="text-xl font-bold text-slate-900">${monthly.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">/month</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const style = planStyles[plan.slug];
            const colors = getColorClasses(style.color);
            const Icon = style.icon;
            const monthly = truckCount * plan.price;

            return (
              <Card
                key={plan.name}
                className={`relative transition-all duration-300 ${
                  plan.popular
                    ? `${colors.border} border-2 shadow-xl scale-105`
                    : "shadow-lg"
                } hover:shadow-2xl`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-lg">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-4 pt-8">
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${colors.icon} mb-4 w-fit`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription className="text-sm">{plan.tagline}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">${plan.price}</span>
                      <span className="text-slate-500 text-sm">/truck/month</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {truckCount} trucks = ${monthly.toLocaleString()}/mo
                    </p>
                    {plan.price6Plus < plan.price && (
                      <p className="text-xs text-slate-500">
                        6+ trucks: ${plan.price6Plus}/truck/month
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      Annual billing: ${annualPrice(plan).toLocaleString()}/truck/year — 2 months free
                    </p>
                  </div>

                  <p className="text-sm text-slate-600">{plan.description}</p>

                  <ul className="space-y-2.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Link href="/register" className="w-full">
                    <Button
                      className={`w-full h-11 ${colors.button}`}
                    >
                      Start Free Trial
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* New Authority Package + File-For-Me */}
        <div className="max-w-5xl mx-auto mb-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="shadow-lg border-violet-200">
            <CardHeader>
              <Badge className="w-fit mb-2 bg-violet-100 text-violet-700 border-violet-200">
                New carriers
              </Badge>
              <CardTitle className="text-xl">{newAuthorityPackage.name}</CardTitle>
              <CardDescription>{newAuthorityPackage.tagline}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">${newAuthorityPackage.price}</span>
                <span className="text-slate-500 text-sm">one-time</span>
              </div>
              <ul className="space-y-2.5">
                {newAuthorityPackage.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 leading-relaxed">
                Government fees (FMCSA, UCR, state) pass through at cost, on
                their own line — never marked up. After your first 90 days,
                continue on Managed or Full Service, or step down to Starter.
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/new-authority" className="w-full">
                <Button className="w-full h-11 bg-violet-600 hover:bg-violet-700">
                  See how it works
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardFooter>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <Badge className="w-fit mb-2 bg-slate-100 text-slate-700 border-slate-200">
                No subscription
              </Badge>
              <CardTitle className="text-xl">File-For-Me — ${fileForMePrice} per filing</CardTitle>
              <CardDescription>
                One filing, done for you. No plan required.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {fileForMeMenu.map((item) => (
                  <li key={item.filing} className="flex items-start justify-between gap-2">
                    <span className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700">{item.filing}</span>
                    </span>
                    <span className="text-xs text-slate-400 text-right">{item.note}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 leading-relaxed">
                Government fees and taxes pass through at cost. And if you
                subscribe to Managed or Full Service, these filings are
                included — <strong className="text-slate-700">subscribers never pay per-filing fees, ever.</strong>
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full h-11">
                  Start free, file from your dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>

        {/* How the free offer works */}
        <div className="max-w-3xl mx-auto mb-10 text-center">
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-900">How the free offer works:</strong>{" "}
            Your first truck is free forever on every plan — full deadline
            tracking, no credit card, no trial clock. Paid pricing starts when
            you add a second truck or choose a done-for-you tier for filing.
            Every paid plan also starts with a 14-day free trial, so you can
            watch us file before you pay us to.
          </p>
        </div>

        {/* Fee clarity — what your subscription covers */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">
                What your subscription covers — and what it doesn&apos;t
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                Your PermitIQ subscription pays for PermitIQ: deadline tracking,
                return preparation, and filing on your behalf. It does{" "}
                <strong className="text-slate-900">not</strong> include
                government charges, and we never mark them up.
              </p>
              <p>
                Government fees — the UCR registration fee, the Form 2290 tax,
                IRP registration fees, and any IFTA tax your return shows due —
                are set by the government and{" "}
                <strong className="text-slate-900">pass through at cost</strong>,
                exactly what the agency charges. Before we submit any filing
                that carries a government fee, you&apos;ll see the amount in
                your dashboard. No surprises, no padded &ldquo;service&rdquo;
                line items.
              </p>
              <p>
                One more thing your subscription never does: charge you per
                filing. On Managed and Full Service, every filing in your
                tier is included in the monthly price — IFTA quarters, IRP
                renewals, UCR, 2290. Traditional agents commonly add $50–$100
                per filing on top of their monthly fee. We don&apos;t.
              </p>
              <p>
                That&apos;s the same arrangement every traditional compliance
                agent uses — they just don&apos;t put it on their pricing page.
                We do.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filing guarantee — our error, our cost */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className="shadow-lg border-green-200">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                Our filing guarantee
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                If a filing we manage is late or incorrect{" "}
                <strong className="text-slate-900">because of our error</strong>,
                we cover the resulting penalties and interest — and we correct
                the filing free.
              </p>
              <p>
                Your filings are your legal responsibility, and the tax itself
                is always yours; what we guarantee is our work. If we mess it
                up, we pay for the mess.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Agent comparison callout */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className="shadow-lg border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
            <CardContent className="pt-6 pb-6">
              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Still paying a compliance agent $110-150/truck/month?
                </h3>
                <p className="text-sm text-slate-600 mb-4">
                  A traditional agent&apos;s $110/month is just the base — add roughly $100 every time they file something for you (an IRP renewal, a 2290, a drug test) and the true cost lands near $2,100 per truck, per year. Full Service at $119/truck replaces your agent completely — filings included, no per-filing fees. Managed at $79/truck handles all your filings. Starter at $15/truck gives you the tools to do it yourself in minutes.
                </p>
                <div className="flex items-center justify-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">$2,100+</p>
                    <p className="text-slate-500">Agent true cost/truck/year</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400" />
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">$948</p>
                    <p className="text-slate-500">Managed/truck/year</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Every plan includes */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Every plan includes</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "IFTA/IRP tracking",
              "Document storage",
              "Expiration alerts",
              "14-day free trial",
              "FMCSA lookup",
              "Mobile access",
              "SSL encryption",
              "99.9% uptime",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-700">
                <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Frequently asked questions</h2>
          <div className="space-y-6">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">What&apos;s the difference between the three tiers?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  <strong>Starter ($15/truck)</strong> gives you the tools to manage compliance yourself &mdash; calculators, deadline alerts, document storage, and ELD sync. <strong>Managed ($79/truck, $69 at 6+ trucks)</strong> means we file your IFTA, IRP, UCR, and 2290 for you — no per-filing fees. <strong>Full Service ($119/truck, $109 at 6+ trucks)</strong> replaces your compliance agent entirely with a dedicated compliance manager and audit defense. New carriers usually start with the one-time $449 New Authority Package, which includes the first 90 days of Managed.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Are government fees included in my plan?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  No. Your plan covers tracking, preparing, and filing. Government charges (UCR, 2290 tax, IRP fees, IFTA tax due) are passed through at cost with no markup, and you&apos;ll see the exact amount before any filing is submitted.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">What if PermitIQ makes a filing error?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Then we pay for it. If a filing we manage is late or incorrect because of our error, we cover the resulting penalties and interest and correct the filing free. The underlying tax is always the carrier&apos;s — what we guarantee is our work.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Do you charge per filing?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Subscribers: never. On Managed and Full Service, every filing in your tier is included in the monthly price. No subscription? File-For-Me handles a single filing for $99 (government fees at cost) — the same work traditional agents typically charge $50–$100 per filing for, on top of a monthly fee.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Is there an annual billing discount?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Yes — annual billing is pay for 10 months, get 12 (2 months free) on every paid tier: Starter $150/truck/year, Managed $790 (6+ trucks $690), Full Service $1,190 (6+ trucks $1,090).
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">How does per-truck pricing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  You pay based on the number of active trucks in your fleet. 10 trucks on the Starter plan = $150/month. Your bill adjusts automatically as you add or remove trucks. No fleet size limits on any tier.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Can I switch tiers?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Yes. Upgrade or downgrade anytime from your billing page. Changes are prorated. Most carriers start on Starter and move to Managed once they see how much time it saves.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">What happens after the free trial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  After your 14-day trial, you&apos;ll be prompted to enter payment information. Your card won&apos;t be charged until the trial ends. You keep all your data regardless of which plan you choose.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">How does Managed/Full Service filing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Your data syncs from Samsara or CSV imports. Our compliance team prepares and submits filings on your behalf before deadlines. You get notified when filings are submitted and can track status in your dashboard. Turnaround is 2-5 business days depending on the filing type.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to simplify your fleet compliance?
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Stop paying compliance agents $110+/truck. Start your free trial today.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="shadow-xl h-12 px-8">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold">PermitIQ Fleet</span>
            </Link>
            <div className="flex gap-8 text-sm text-slate-600">
              <Link href="/pricing" className="hover:text-blue-600">Pricing</Link>
              <Link href="/integrations" className="hover:text-blue-600">Integrations</Link>
              <Link href="/new-authority" className="hover:text-blue-600">New Authority</Link>
              <Link href="/blog" className="hover:text-blue-600">Blog</Link>
              <Link href="/terms" className="hover:text-blue-600">Terms of Service</Link>
              <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
              <Link href="/login" className="hover:text-blue-600">Sign in</Link>
            </div>
            <div className="text-sm text-slate-500 text-center md:text-right">
              &copy; 2026 PermitIQ Fleet. All rights reserved.
              <span className="block text-xs text-slate-400 mt-1">
                Support:{" "}
                <a href="mailto:support@permitiqfleet.com" className="hover:text-blue-600">
                  support@permitiqfleet.com
                </a>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PricingPage;
