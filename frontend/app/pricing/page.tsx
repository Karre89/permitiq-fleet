"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Truck, Shield, Sparkles, ArrowRight, Zap } from "lucide-react";

const PricingPage = () => {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Starter",
      description: "Perfect for small fleets getting started with compliance",
      monthlyPrice: 49,
      yearlyPrice: 470,
      icon: Truck,
      color: "blue",
      features: [
        "Up to 5 trucks",
        "Basic filing management",
        "Email reminders",
        "Document storage (5GB)",
        "Email support",
        "Mobile app access",
      ],
      cta: "Start Free Trial",
      popular: false,
    },
    {
      name: "Professional",
      description: "For growing fleets that need advanced features",
      monthlyPrice: 149,
      yearlyPrice: 1430,
      icon: Shield,
      color: "indigo",
      features: [
        "Up to 25 trucks",
        "Automated filing reminders",
        "Priority email & chat support",
        "Document storage (50GB)",
        "Advanced analytics",
        "Team collaboration",
        "API access",
        "Custom reports",
      ],
      cta: "Start Free Trial",
      popular: true,
    },
    {
      name: "Enterprise",
      description: "Unlimited power for large fleets and brokers",
      monthlyPrice: 399,
      yearlyPrice: 3830,
      icon: Sparkles,
      color: "purple",
      features: [
        "Unlimited trucks",
        "White-glove onboarding",
        "Dedicated account manager",
        "Unlimited document storage",
        "Custom integrations",
        "Advanced security & SSO",
        "Custom SLAs",
        "Phone & priority support",
      ],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  const getColorClasses = (color: string) => {
    const classes = {
      blue: {
        icon: "from-blue-500 to-blue-600",
        badge: "bg-blue-100 text-blue-700 border-blue-200",
        button: "bg-blue-600 hover:bg-blue-700",
        border: "border-blue-200",
      },
      indigo: {
        icon: "from-indigo-500 to-indigo-600",
        badge: "bg-indigo-100 text-indigo-700 border-indigo-200",
        button: "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700",
        border: "border-indigo-300",
      },
      purple: {
        icon: "from-purple-500 to-purple-600",
        badge: "bg-purple-100 text-purple-700 border-purple-200",
        button: "bg-purple-600 hover:bg-purple-700",
        border: "border-purple-200",
      },
    };
    return classes[color as keyof typeof classes] || classes.blue;
  };

  const savings = Math.round(((plans[1].monthlyPrice * 12 - plans[1].yearlyPrice) / (plans[1].monthlyPrice * 12)) * 100);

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
            14-day free trial • No credit card required
          </Badge>
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Choose the perfect plan for your fleet. All plans include our core compliance features.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center items-center gap-4 mb-12">
          <span className={`text-sm font-medium ${billingCycle === "monthly" ? "text-slate-900" : "text-slate-500"}`}>
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              billingCycle === "yearly" ? "bg-indigo-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                billingCycle === "yearly" ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${billingCycle === "yearly" ? "text-slate-900" : "text-slate-500"}`}>
            Yearly
            <Badge className="ml-2 bg-green-100 text-green-700 border-green-200 text-xs">
              Save {savings}%
            </Badge>
          </span>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => {
            const colors = getColorClasses(plan.color);
            const Icon = plan.icon;
            const price = billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            const pricePerMonth = billingCycle === "yearly" ? Math.round(plan.yearlyPrice / 12) : plan.monthlyPrice;

            return (
              <Card
                key={plan.name}
                className={`relative ${plan.popular ? `${colors.border} border-2 shadow-xl scale-105` : "shadow-lg"} hover:shadow-2xl transition-all duration-300`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-lg">
                      ⭐ Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-8 pt-8">
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${colors.icon} mb-4 w-fit`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-base">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold">${pricePerMonth}</span>
                    <span className="text-slate-500">/month</span>
                  </div>
                  {billingCycle === "yearly" && (
                    <p className="text-sm text-slate-500">
                      Billed ${price} annually
                    </p>
                  )}

                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Link href="/register" className="w-full">
                    <Button
                      className={`w-full h-11 ${plan.popular ? colors.button + " shadow-lg" : colors.button}`}
                    >
                      {plan.cta}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Frequently asked questions</h2>
          <div className="space-y-6">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Can I change plans later?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we&apos;ll prorate the charges.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">What happens after the free trial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  After your 14-day trial, you&apos;ll be prompted to enter payment information. Your card won&apos;t be charged until the trial ends.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Do you offer discounts for non-profits?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Yes! We offer special pricing for non-profit organizations. Contact our sales team to learn more.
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
            Stop tracking permits in spreadsheets. Start your free trial today
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="shadow-xl h-12 px-8">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;

