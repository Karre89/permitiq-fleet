"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Shield, ArrowRight, Zap, Users, FileText, Headphones } from "lucide-react";
import { plans, annualPrice, newAuthorityPackage, fileForMePrice, fileForMeMenu, fileForMeFeeNote } from "@/lib/plans";
import { getPlan, monthlyPrice, usd, ANNUAL_MONTHS_BILLED, MAX_TRUCKS } from "@/lib/plans";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

/** Page-local presentation per plan slug (data lives in lib/plans.ts). */
const planStyles: Record<string, { icon: any }> = {
  free: { icon: Shield },
  managed: { icon: FileText },
  full_service: { icon: Headphones },
};

const cardClass = "bg-night-panel border-night-line text-night-ink shadow-none rounded-md";

const managed = getPlan("managed");
const fullService = getPlan("full_service");
/** Worked example used in the FAQ, computed from plans.ts. */
const EXAMPLE_TRUCKS = 9;

const PricingPage = () => {
  const [truckCount, setTruckCount] = useState(5);

  return (
    <div className="min-h-screen bg-night-base text-night-ink">
      <SiteHeader />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-night-panel text-night-ink border-night-line">
            <Zap className="w-3 h-3 mr-1 text-brand" />
            Free plan &bull; No credit card required
          </Badge>
          <h1 className="font-display text-5xl font-extrabold tracking-tight mb-4 text-night-ink">
            Published prices. No sales call.
          </h1>
          <p className="text-xl text-night-mute max-w-2xl mx-auto">
            Deadline tracking for your whole fleet is free. If you want us to
            file, Managed starts at {usd(managed.basePrice)}/month for up to{" "}
            {managed.includedTrucks} trucks.
          </p>
        </div>

        {/* Fleet Size Calculator */}
        <div className="max-w-2xl mx-auto mb-16">
          <Card className={cardClass}>
            <CardContent className="pt-6 pb-8 px-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand" />
                  <span className="font-semibold text-night-ink">Fleet size calculator</span>
                </div>
                <span className="text-sm text-night-mute">{truckCount} truck{truckCount !== 1 ? "s" : ""}</span>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="truck-count" className="text-sm text-night-mute">How many trucks?</label>
                  <input
                    id="truck-count"
                    type="number"
                    min={1}
                    max={MAX_TRUCKS}
                    value={truckCount}
                    onChange={(e) =>
                      setTruckCount(Math.min(MAX_TRUCKS, Math.max(1, Math.floor(Number(e.target.value)) || 1)))
                    }
                    className="w-24 h-9 rounded-md border border-night-line bg-night-base px-2 text-right text-lg font-bold text-night-ink"
                  />
                </div>
                <input
                  type="range"
                  aria-label="Number of trucks"
                  value={Math.min(truckCount, 50)}
                  onChange={(e) => setTruckCount(Number(e.target.value))}
                  min={1}
                  max={50}
                  step={1}
                  className="w-full h-2 bg-night-line rounded-md appearance-none cursor-pointer accent-[#FF6A00]"
                />
                <div className="flex justify-between mt-1 text-xs text-night-mute">
                  <span>1</span>
                  <span>10</span>
                  <span>20</span>
                  <span>30</span>
                  <span>40</span>
                  <span>50+</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {plans.map((plan) => (
                  <div key={plan.slug} className="bg-night-base border border-night-line rounded-md p-3 text-center">
                    <p className="text-xs text-night-mute font-medium">{plan.name}</p>
                    <p className="text-xl font-bold text-night-ink">{usd(monthlyPrice(plan, truckCount))}</p>
                    <p className="text-xs text-night-mute">/month</p>
                    {plan.basePrice > 0 && (
                      <p className="text-xs text-night-mute mt-1">
                        or {usd(annualPrice(plan, truckCount))}/year
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const style = planStyles[plan.slug];
            const Icon = style.icon;
            const isFree = plan.basePrice === 0;

            return (
              <Card
                key={plan.slug}
                className={`relative transition-all duration-300 ${cardClass} ${
                  plan.popular ? "border-2 border-brand" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-brand text-night-base border-0 font-semibold">
                      Most popular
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
                      <span className="text-4xl font-bold text-night-ink">{usd(plan.basePrice)}</span>
                      <span className="text-night-mute text-sm">/month</span>
                    </div>
                    {isFree ? (
                      <p className="text-xs text-night-mute mt-1">Any number of trucks. No credit card.</p>
                    ) : (
                      <>
                        <p className="text-xs text-night-mute mt-1">
                          Includes up to {plan.includedTrucks} trucks. {usd(plan.extraTruckPrice)}/month
                          per truck from truck {plan.includedTrucks + 1}.
                        </p>
                        <p className="text-xs text-night-mute">
                          {truckCount} truck{truckCount !== 1 ? "s" : ""} = {usd(monthlyPrice(plan, truckCount))}/month
                        </p>
                        <p className="text-xs text-night-mute">
                          Annual: {usd(plan.basePrice * ANNUAL_MONTHS_BILLED)}/year, plus{" "}
                          {usd(plan.extraTruckPrice * ANNUAL_MONTHS_BILLED)}/year per extra truck
                          (pay {ANNUAL_MONTHS_BILLED} months, get 12).
                        </p>
                      </>
                    )}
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
                      {isFree ? "Start free" : "Start free trial"}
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
                <span className="text-4xl font-bold text-night-ink">{usd(newAuthorityPackage.price)}</span>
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
                their own line, never marked up. After your first 90 days,
                continue on Managed or Full Service, or move to the Free plan.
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
                Government fees and taxes pass through at cost. Managed and
                Full Service subscribers pay no per-filing fee for filings in
                their plan (BOC-3 is in Full Service).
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
            The Free plan tracks deadlines for every truck in your fleet at no
            cost, with no credit card and no time limit. You pay only when you
            want us to file: subscribe to Managed or Full Service, or use
            File-For-Me at {usd(fileForMePrice)} for a single filing. Managed
            and Full Service start with a 14-day free trial.
          </p>
        </div>

        {/* Fee clarity: what your subscription covers */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className={cardClass}>
            <CardHeader>
              <CardTitle className="text-xl font-display text-night-ink">
                What your subscription covers, and what it doesn&apos;t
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
                Government fees (the UCR registration fee, the Form 2290 tax,
                IRP registration fees, and any IFTA tax your return shows due)
                are set by the government and{" "}
                <strong className="text-night-ink">pass through at cost</strong>,
                exactly what the agency charges. Before we submit any filing
                that carries a government fee, you&apos;ll see the amount in
                your dashboard.
              </p>
              <p>
                Your subscription does not charge per filing. On Managed and
                Full Service, every filing in your plan is included in the
                monthly price: IFTA quarters, IRP renewals, UCR, Form 2290,
                and MCS-150, plus BOC-3 on Full Service.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filing guarantee: our error, our cost */}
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
                we cover the resulting penalties and interest, and we correct
                the filing free.
              </p>
              <p>
                Your filings are your legal responsibility, and the tax itself
                is always yours; what we guarantee is our work. Coverage under
                this guarantee is capped at the amount paid for that filing.
              </p>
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
              "Deadline tracking",
              "Expiration alerts",
              "Document storage",
              "IFTA calculator",
              "FMCSA lookup",
              "Mobile access",
              "SSL encryption",
              "No contracts",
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
                <CardTitle className="text-lg font-display text-night-ink">What&apos;s the difference between the three plans?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  <strong>Free ($0)</strong> tracks every deadline for your whole fleet and gives you the calculators, alerts, document storage, and ELD sync. You file. <strong>Managed ({usd(managed.basePrice)}/month for up to {managed.includedTrucks} trucks, then {usd(managed.extraTruckPrice)}/month per truck)</strong> means we file your IFTA, IRP, UCR, Form 2290, and MCS-150, with no per-filing fees. <strong>Full Service ({usd(fullService.basePrice)}/month for up to {fullService.includedTrucks} trucks, then {usd(fullService.extraTruckPrice)}/month per truck)</strong> adds BOC-3 filing, driver qualification file and drug and alcohol program tracking with reminders, and audit prep. New carriers can start with the one-time {usd(newAuthorityPackage.price)} New Authority Package, which includes the first 90 days of Managed.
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
                  Then we pay for it. If a filing we manage is late or incorrect because of our error, we cover the resulting penalties and interest and correct the filing free. Coverage is capped at the amount paid for that filing. The underlying tax is always the carrier&apos;s. What we guarantee is our work.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Do you charge per filing?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Subscribers: never. On Managed and Full Service, every filing in your tier is included in the monthly price. No subscription? File-For-Me handles a single filing for a {usd(fileForMePrice)} service fee (government fees at cost, where a filing has one). The MCS-150 update has no government fee, and you can file it with FMCSA yourself at no cost.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Is there an annual billing discount?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Yes. Annual billing is pay for {ANNUAL_MONTHS_BILLED} months, get 12. Managed is {usd(managed.basePrice * ANNUAL_MONTHS_BILLED)}/year for up to {managed.includedTrucks} trucks, plus {usd(managed.extraTruckPrice * ANNUAL_MONTHS_BILLED)}/year per extra truck. Full Service is {usd(fullService.basePrice * ANNUAL_MONTHS_BILLED)}/year for up to {fullService.includedTrucks} trucks, plus {usd(fullService.extraTruckPrice * ANNUAL_MONTHS_BILLED)}/year per extra truck.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">How does truck pricing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Managed and Full Service include up to {managed.includedTrucks} trucks in the base price. Each truck after that adds {usd(managed.extraTruckPrice)}/month on Managed or {usd(fullService.extraTruckPrice)}/month on Full Service. For example, {EXAMPLE_TRUCKS} trucks on Managed is {usd(managed.basePrice)} + {EXAMPLE_TRUCKS - managed.includedTrucks} &times; {usd(managed.extraTruckPrice)} = {usd(monthlyPrice(managed, EXAMPLE_TRUCKS))}/month. You set your truck count when you subscribe. Tell us when your fleet changes and we adjust it. The Free plan has no truck limit.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">Can I switch plans?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Yes. Upgrade or downgrade from your billing page. Changes are prorated. You can also cancel and move to the Free plan at any time and keep deadline tracking.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">What happens after the free trial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Managed and Full Service start with a 14-day free trial. Your card is not charged until the trial ends. If you cancel, you move to the Free plan and keep your data and deadline tracking.
                </p>
              </CardContent>
            </Card>

            <Card className={cardClass}>
              <CardHeader>
                <CardTitle className="text-lg font-display text-night-ink">How does Managed and Full Service filing work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-night-mute">
                  Your data syncs from Samsara or CSV imports. Our compliance team prepares and submits filings on your behalf before deadlines. You get notified when filings are submitted and can track status in your dashboard.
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
            Start free. Track every deadline for your fleet at no cost.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-brand hover:bg-brand-hover text-night-base h-12 px-8 rounded-md shadow-none font-semibold">
              Start free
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
