"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import {
  CreditCard,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Shield,
  FileText,
  Headphones,
  Truck,
} from "lucide-react";
import {
  paidPlans,
  periodPrice,
  priceSummary,
  resolveTier,
  usd,
  MAX_TRUCKS,
  type BillingInterval,
  type PlanSlug,
} from "@/lib/plans";

interface CompanyBilling {
  subscription_tier: string;
  subscription_status: string;
  stripe_customer_id: string | null;
}

/** Icons per current plan. Names, prices, and features come from lib/plans.ts. */
const PLAN_ICONS: Record<PlanSlug, any> = {
  free: Shield,
  managed: FileText,
  full_service: Headphones,
};

export default function BillingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [billing, setBilling] = useState<CompanyBilling | null>(null);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [truckCount, setTruckCount] = useState(1);
  const [billingInterval, setBillingInterval] = useState<BillingInterval>("monthly");

  useEffect(() => {
    if (!user?.company_id) return;
    const loadBilling = async () => {
      const [{ data: companyData }, { count }] = await Promise.all([
        supabase
          .from("companies")
          .select("subscription_tier, subscription_status, stripe_customer_id")
          .eq("id", user.company_id)
          .single(),
        supabase
          .from("trucks")
          .select("*", { count: "exact", head: true })
          .eq("company_id", user.company_id)
          .eq("status", "active"),
      ]);
      setBilling(companyData);
      setTruckCount(Math.max(count || 1, 1));
      setLoading(false);
    };
    loadBilling();
  }, [user?.company_id]);

  const openPortal = async () => {
    setPortalLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error);
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (err: any) {
      toast({
        title: "Failed to open billing portal",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setPortalLoading(false);
    }
  };

  const handleUpgrade = async (plan: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan, billing: billingInterval, truckCount }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error);
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (err: any) {
      toast({
        title: "Failed to start checkout",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // 'starter', legacy, unknown, and empty tiers all resolve to Free access
  // (lib/plans.ts resolveTier), so no stored value can crash this page.
  const { plan: currentPlan, legacyName } = resolveTier(billing?.subscription_tier);
  const currentStatus = billing?.subscription_status || "active";
  const TierIcon = PLAN_ICONS[currentPlan.slug];
  const isLegacy = legacyName !== null;
  const planTitle = isLegacy ? legacyName : currentPlan.name;
  const currentIdx = paidPlans.findIndex((p) => p.slug === currentPlan.slug);
  const upgradeOptions = isLegacy ? paidPlans : paidPlans.filter((_, idx) => idx > currentIdx);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground mt-2">Manage your subscription and billing</p>
      </div>

      {/* Current Plan */}
      <Card className="shadow-lg border-blue-200">
        <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-night-base rounded-lg">
                <TierIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {planTitle} Plan
                  <Badge
                    variant={currentStatus === "active" ? "default" : "destructive"}
                    className={currentStatus === "active" ? "bg-green-600" : ""}
                  >
                    {currentStatus === "active" ? "Active" : currentStatus}
                  </Badge>
                  {isLegacy && (
                    <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50">
                      Legacy
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  {isLegacy
                    ? "Your plan from before our current pricing. It stays as it is until you switch."
                    : priceSummary(currentPlan)}
                </CardDescription>
              </div>
            </div>
            {billing?.stripe_customer_id && (
              <Button
                variant="outline"
                onClick={openPortal}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CreditCard className="h-4 w-4 mr-2" />
                )}
                Manage Billing
                <ExternalLink className="h-3 w-3 ml-2" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3">
            {(isLegacy ? [] : currentPlan.features).map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {upgradeOptions.length > 0 && (
        <>
          <Separator />
          <div>
            <h2 className="text-xl font-semibold mb-4">
              {isLegacy ? "Switch to a current plan" : "Upgrade your plan"}
            </h2>
            <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg border">
              <Truck className="h-4 w-4 text-slate-500" />
              <span className="text-sm text-slate-600">Trucks:</span>
              <input
                type="number"
                min={1}
                max={MAX_TRUCKS}
                value={truckCount}
                onChange={(e) => setTruckCount(Math.min(MAX_TRUCKS, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-20 h-8 rounded-md border border-input bg-background px-2 text-sm text-center"
              />
              <span className="text-xs text-slate-400">
                (auto-detected from your fleet)
              </span>
              <div className="ml-auto flex rounded-md border bg-white text-sm" role="group" aria-label="Billing interval">
                {(["monthly", "yearly"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBillingInterval(opt)}
                    aria-pressed={billingInterval === opt}
                    className={`px-3 py-1 rounded-md ${billingInterval === opt ? "bg-slate-900 text-white" : "text-slate-600"}`}
                  >
                    {opt === "monthly" ? "Monthly" : "Yearly (pay 10 months)"}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upgradeOptions.map((info) => {
                  const key = info.slug;
                  const Icon = PLAN_ICONS[key];
                  const isCurrent = key === currentPlan.slug && !isLegacy;
                  return (
                    <Card key={key} className={`shadow-md hover:shadow-lg transition-shadow ${isCurrent ? "border-blue-300 bg-blue-50/30" : ""}`}>
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5 text-blue-600" />
                          <CardTitle className="text-lg">{info.name}</CardTitle>
                        </div>
                        <CardDescription className="text-lg font-semibold text-slate-900">
                          {usd(periodPrice(info, truckCount, billingInterval))}/{billingInterval === "yearly" ? "year" : "month"}
                        </CardDescription>
                        <p className="text-xs text-slate-500">
                          {truckCount} truck{truckCount !== 1 ? "s" : ""}. {priceSummary(info, billingInterval)}.
                        </p>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 mb-4">
                          {info.features.map((f) => (
                            <li key={f} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="h-3 w-3 text-green-600" />
                              {f}
                            </li>
                          ))}
                        </ul>
                        {isCurrent ? (
                          <Button className="w-full" variant="outline" disabled>
                            Current Plan
                          </Button>
                        ) : (
                          <Button
                            className="w-full bg-brand"
                            onClick={() => handleUpgrade(key)}
                          >
                            {isLegacy ? "Switch to" : "Upgrade to"} {info.name}
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        </>
      )}

      {/* No subscription yet */}
      {!billing?.stripe_customer_id && currentPlan.slug === "free" && !isLegacy && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900">You&apos;re on the Free plan</p>
                <p className="text-sm text-amber-700 mt-1">
                  Deadline tracking is free for your whole fleet. Upgrade to Managed or Full Service when you want us to file for you.
                </p>
                <Link href="/pricing">
                  <Button variant="outline" size="sm" className="mt-3 border-amber-600 text-amber-700">
                    View all plans <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
