"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Shield, ArrowRight, Zap, Users, FileText, Headphones } from "lucide-react";
import { plans, annualPrice, newAuthorityPackage, fileForMePrice, fileForMeMenu, fileForMeFeeNote } from "@/lib/plans";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

/** Page-local presentation per plan slug (data lives in lib/plans.ts). */
const planStyles: Record<string, { icon: any }> = {
  starter: { icon: Shield },
  managed: { icon: FileText },
  full_service: { icon: Headphones },
};

const cardClass = "bg-night-panel border-night-line text-night-ink shadow-none rounded-md";

const PricingPage = () => {
  const [truckCount, setTruckCount] = useState(10);

  return (
    <div className="min-h-screen bg-night-base text-night-ink">
      <SiteHeader />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-night-panel text-night-ink border-night-line">
            <Zap className="w-3 h-3 mr-1 text-brand" />
            14-day free trial &bull; No credit card required
          </Badge>
          <h1 className="font-display text-5xl font-extrabold tracking-tight mb-4 text-night-ink">
            Compliance agents charge $110-150/truck.
          </h1>
          <p className="text-xl text-night-mute max-w-2xl mx-auto">
            Get the same coverage starting at $15/truck/month. Pick how much help you need.
          </p>
        </div>

        {/* Fleet Size Calculator */}
        <div className="max-w-2xl mx-auto mb-16">
          <Card className={cardClass}>
            <CardContent className="pt-6 pb-8 px-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand" />
                  <span className="font-semibold text-night-ink">Fleet Size Calculator</span>
                </div>
                <span className="text-sm text-night-mute">{truckCount} truck{truckCount !== 1 ? "s" : ""}</span>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-night-mute">How many trucks?</span>
                  <span className="text-2xl font-bold text-night-ink">{truckCount}</span>
                </div>
                <input
                  type="range"
                  value={truckCount}
                  onChange={(e) => setTruckCount(Number(e.target.value))}
                  min={1}
                  max={200}
                  step={1}
                  className="w-full h-2 bg-night-line rounded-md appearance-none cursor-pointer accent-[#FF6A00]"
                />
                <div className="flex justify-between mt-1 text-xs text-night-mute">
                  <span>1</span>
                  <span>50</span>
                  <span>100</span>
                  <span>150</span>
                  <span>200</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const monthly =
                    truckCount *
                    (truckCount >= 6 ? plan.price6Plus : plan.price);
                  return (
                    <div key={plan.slug} className="bg-night-base border border-night-line rounded-md p-3 text-center">
                      <p className="text-xs text-night-mute font-medium">{plan.name}</p>
                      <p className="text-xl font-bold text-night-ink">${monthly.toLocaleString()}</p>
                      <p className="text-xs text-night-mute">/month</p>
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
            const Icon = style.icon;
            const monthly =
              truckCount * (truckCount >= 6 ? plan.price6Plus : plan.price);

            return (
              <Card
                key={plan.name}
                className={`relative transition-all duration-300 ${cardClass} ${
                  plan.popular ? "border-2 border-brand" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-brand text-night-base border-0 font-semibold">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-4 pt-8">
                  <div
                    className={`inline-flex p-3 rounded-md mb-4 w-fit ${
                      plan.popular
                        ? "bg-brand text-night-base"
                        : "bg-night-base border border-night-line text-brand"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-xl font-display text-night-ink">{plan.name}</CardTitle>
                  <CardDescription className="text-sm text-night-mute">{plan.tagline}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-night-ink">${plan.price}</span>
                      <span className="text-night-mute text-sm">/truck/month</span>
                    </div>
                    <p className="text-xs text-night-mute mt-1">
                      {truckCount} trucks = ${monthly.toLocaleString()}/mo
                    </p>
                    {plan.price6Plus < plan.price && (
                      <p className="text-xs text-night-mute">
                        6+ trucks: ${plan.price6Plus}/truck/month
                      </p>
                    )}
                    <p className="text-xs text-night-mute">
                      Annual billing: ${annualPrice(plan).toLocaleString()}/truck/year — 2 months free
                      {plan.price6Plus < plan.price && (
                        <>
                          {" "}
                          (${annualPrice(plan, true).toLocaleString()}/truck/year at 6+ trucks)
                        </>
                      )}
                    </p>
                  </div>

                  <p className="text-sm text-night-mute">{plan.description}</p>

                  <ul className="space-y-2.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-night-ink/85">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Link href="/register" className="w-full">
                    <Button
                      className={`w-full h-11 rounded-md shadow-none font-semibold ${
                        plan.popular
                          ? "bg-brand hover:bg-brand-hover text-night-base"
                          : "bg-transparent border border-night-line text-night-ink hover:border-brand hover:text-brand"
                      }`}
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
          <Card className={cardClass}>
            <CardHeader>
              <Badge className="w-fit mb-2 bg-brand/10 text-brand border-brand/30">
                New carriers
              </Badge>
              <CardTitle className="text-xl font-display text-night-ink">{newAuthorityPackage.name}</CardTitle>
              <CardDescription className="text-night-mute">{newAuthorityPackage.tagline}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-night-ink">${newAuthorityPackage.price}</span>
                <span className="text-night-mute text-sm">one-time</span>
              </div>
              <ul className="space-y-2.5">
                {newAuthorityPackage.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-night-ink/85">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-night-mute leading-relaxed">
                Government fees (FMCSA, UCR, state) pass through at cost, on
                their own line — never marked up. After your first 90 days,
                continue on Managed or Full Service, or step down to Starter.
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/new-authority" className="w-full">
                <Button className="w-full h-11 bg-brand hover:bg-brand-hover text-night-base rounded-md shadow-none font-semibold">
                  See how it works
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardFooter>
          </Card>

          <Card className={cardClass}>
            <CardHeader>
              <Badge className="w-fit mb-2 bg-night-base text-night-mute border-night-line">
                No subscription
              </Badge>
              <CardTitle className="text-xl font-display text-night-ink">File-For-Me — ${fileForMePrice} service fee per filing</CardTitle>
              <CardDescription className="text-night-mute">
                One filing, done for you. No plan required.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {fileForMeMenu.map((item) => (
                  <li key={item.filing} className="flex items-start justify-between gap-2">
                    <span className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-night-ink/85">{item.filing}</span>
                    </span>
                    <span className="text-xs text-night-mute text-right">{item.note}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-night-mute leading-relaxed">
                {fileForMeFeeNote}
              </p>
              <p className="text-xs text-night-mute leading-relaxed">
                Government fees and taxes pass through at cost. And if you
                subscribe to Managed or Full Service, these filings are
                included — <strong className="text-night-ink">subscribers never pay per-filing fees, ever.</strong>
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full h-11 bg-transparent border-night-line text-night-ink hover:bg-night-base hover:text-night-ink rounded-md shadow-none">
                  Start free, file from your dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>

        {/* How the free offer works */}
        <div className="max-w-3xl mx-auto mb-10 text-center">
          <p className="text-sm text-night-mute leading-relaxed">
            <strong className="text-night-ink">How the free offer works:</strong>{" "}
            Your first truck is free forever on every plan — full deadline
            tracking, no credit card, no trial clock. Paid pricing starts when
            you add a second truck or choose a done-for-you tier for filing.
            Every paid plan also starts with a 14-day free trial, so you can
            watch us file before you pay us to.
          </p>
        </div>

        {/* Fee clarity — what your subscription covers */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className="text-xl font-display text-night-ink">
                What your subscription covers — and what it doesn&apos;t
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-night-mute leading-relaxed">
              <p>
                Your PermitIQ subscription pays for PermitIQ: deadline tracking,
                return preparation, and filing on your behalf. It does{" "}
                <strong className="text-night-ink">not</strong> include
                government charges, and we never mark them up.
              </p>
              <p>
                Government fees — the UCR registration fee, the Form 2290 tax,
                IRP registration fees, and any IFTA tax your return shows due —
                are set by the government and{" "}
                <strong className="text-night-ink">pass through at cost</strong>,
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
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className="text-xl font-display text-night-ink flex items-center gap-2">
                <Shield className="w-5 h-5 text-brand" />
                Our filing guarantee
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-night-mute leading-relaxed">
              <p>
                If a filing we manage is late or incorrect{" "}
                <strong className="text-night-ink">because of our error</strong>,
                we cover the resulting penalties and interest — and we correct
                the filing free.
              </p>
              <p>
                Your filings are your legal responsibility, and the tax itself
                is always yours; what we guarantee is our work. If we mess it
                up, we pay for the mess. Coverage under this guarantee is
                capped at the amount paid for that filing.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Agent comparison callout */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className={cardClass}>
            <CardContent className="pt-6 pb-6">
              <div className="text-center">
                <h3 className="font-display text-lg font-bold text-night-ink mb-2">
                  Still paying a compliance agent $110-150/truck/month?
                </h3>
                <p className="text-sm text-night-mute mb-4">
                  A traditional agent&apos;s $110/month is just the base — add roughly $100 every time they file something for you (an IRP renewal, a 2290, a drug test) and the true cost lands near $2,100 per truck, per year. Full Service at $119/truck replaces your agent completely — filings included, no per-filing fees. Managed at $79/truck handles all your filings. Starter at $15/truck gives you the tools to do it yourself in minutes.
                </p>
                <div className="flex items-center justify-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="font-display text-2xl font-extrabold text-night-mute">$2,100+</p>
                    <p className="text-night-mute">Agent true cost/truck/year</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-night-mute" />
                  <div className="text-center">
                    <p className="font-display text-2xl font-extrabold text-brand">$948</p>
                    <p className="text-night-mute">Managed/truck/year</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Every plan includes */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl font-extrabold text-night-ink">Every plan includes</h2>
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
              <div key={item} className="flex items-center gap-2 text-sm text-night-ink/85">
                <Check className="w-4 h-4 text-brand flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-3xl font-extrabold text-night-ink text-center mb-8">Frequently asked questions</h2>
          <div className="space-y-6">
            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">What&apos;s the difference between the three tiers?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  <strong>Starter ($15/truck)</strong> gives you the tools to manage compliance yourself &mdash; calculators, deadline alerts, document storage, and ELD sync. <strong>Managed ($79/truck, $69 at 6+ trucks)</strong> means we file your IFTA, IRP, UCR, and 2290 for you — no per-filing fees. <strong>Full Service ($119/truck, $109 at 6+ trucks)</strong> replaces your compliance agent entirely with a dedicated compliance manager and audit defense. New carriers usually start with the one-time $449 New Authority Package, which includes the first 90 days of Managed.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Are government fees included in my plan?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  No. Your plan covers tracking, preparing, and filing. Government charges (UCR, 2290 tax, IRP fees, IFTA tax due) are passed through at cost with no markup, and you&apos;ll see the exact amount before any filing is submitted.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">What if PermitIQ makes a filing error?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Then we pay for it. If a filing we manage is late or incorrect because of our error, we cover the resulting penalties and interest and correct the filing free. Coverage is capped at the amount paid for that filing. The underlying tax is always the carrier&apos;s — what we guarantee is our work.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Do you charge per filing?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Subscribers: never. On Managed and Full Service, every filing in your tier is included in the monthly price. No subscription? File-For-Me handles a single filing for a $99 service fee (government fees at cost, where a filing has one). Traditional agents typically charge $50–$100 per filing for the same work, on top of a monthly fee. The MCS-150 update has no government fee, and you can file it with FMCSA yourself at no cost.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Is there an annual billing discount?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Yes — annual billing is pay for 10 months, get 12 (2 months free) on every paid tier: Starter $150/truck/year, Managed $790 (6+ trucks $690), Full Service $1,190 (6+ trucks $1,090).
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">How does per-truck pricing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  You pay based on the number of active trucks in your fleet. 10 trucks on the Starter plan = $150/month. Your bill adjusts automatically as you add or remove trucks. No fleet size limits on any tier.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Can I switch tiers?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Yes. Upgrade or downgrade anytime from your billing page. Changes are prorated. Most carriers start on Starter and move to Managed once they see how much time it saves.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">What happens after the free trial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  After your 14-day trial, you&apos;ll be prompted to enter payment information. Your card won&apos;t be charged until the trial ends. You keep all your data regardless of which plan you choose.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">How does Managed/Full Service filing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Your data syncs from Samsara or CSV imports. Our compliance team prepares and submits filings on your behalf before deadlines. You get notified when filings are submitted and can track status in your dashboard. Turnaround is 2-5 business days depending on the filing type.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-night-panel border-t border-night-line py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="font-display text-3xl font-extrabold text-night-ink mb-4">
            Ready to simplify your fleet compliance?
          </h2>
          <p className="text-night-mute text-lg mb-8">
            Stop paying compliance agents $110+/truck. Start your free trial today.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-brand hover:bg-brand-hover text-night-base h-12 px-8 rounded-md shadow-none font-semibold">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
};

export default PricingPage;
