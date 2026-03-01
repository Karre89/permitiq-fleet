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
  Sparkles,
} from "lucide-react";

interface CompanyBilling {
  subscription_tier: string;
  subscription_status: string;
  stripe_customer_id: string | null;
}

const TIER_INFO: Record<string, { name: string; price: string; perTruck: number; features: string[]; icon: any }> = {
  starter: {
    name: "Starter",
    price: "$15/truck/mo",
    perTruck: 15,
    icon: Shield,
    features: [
      "IFTA calculator with tax rates",
      "Samsara ELD auto-sync",
      "Deadline alerts (30/14/7/1 day)",
      "Document storage (5GB)",
      "CSV mileage import",
      "Email & SMS reminders",
    ],
  },
  managed: {
    name: "Managed",
    price: "$59/truck/mo",
    perTruck: 59,
    icon: FileText,
    features: [
      "Everything in Starter",
      "We file IFTA quarterly returns",
      "We file IRP, UCR & 2290",
      "Proactive deadline management",
      "Priority support",
      "Team collaboration (10 users)",
    ],
  },
  full_service: {
    name: "Full Service",
    price: "$89/truck/mo",
    perTruck: 89,
    icon: Headphones,
    features: [
      "Everything in Managed",
      "Dedicated compliance manager",
      "Audit defense & prep",
      "New authority setup (MC/DOT)",
      "Unlimited document storage",
      "Phone support & Slack channel",
    ],
  },
  // Legacy tier mappings for existing subscribers
  owner_operator: {
    name: "Owner-Operator (Legacy)",
    price: "$29/mo",
    perTruck: 0,
    icon: Truck,
    features: ["Up to 3 trucks", "Email reminders", "1GB storage"],
  },
  small_fleet: {
    name: "Small Fleet (Legacy)",
    price: "$12/truck/mo",
    perTruck: 12,
    icon: Shield,
    features: ["Up to 25 trucks", "Priority support", "10GB storage"],
  },
  mid_fleet: {
    name: "Mid Fleet (Legacy)",
    price: "$10/truck/mo",
    perTruck: 10,
    icon: Shield,
    features: ["Up to 100 trucks", "API access", "50GB storage"],
  },
  enterprise: {
    name: "Enterprise (Legacy)",
    price: "$8/truck/mo",
    perTruck: 8,
    icon: Sparkles,
    features: ["Unlimited trucks", "Priority support", "Unlimited storage"],
  },
  professional: {
    name: "Professional (Legacy)",
    price: "$79/mo",
    perTruck: 0,
    icon: Shield,
    features: ["Up to 25 trucks", "SMS + Email alerts", "50GB storage"],
  },
};

const CURRENT_TIERS = ["starter", "managed", "full_service"];

export default function BillingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [billing, setBilling] = useState<CompanyBilling | null>(null);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [truckCount, setTruckCount] = useState(1);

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
        body: JSON.stringify({ plan, billing: "monthly", truckCount }),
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

  const currentTier = billing?.subscription_tier || "starter";
  const currentStatus = billing?.subscription_status || "active";
  const tierInfo = TIER_INFO[currentTier] || TIER_INFO.starter;
  const TierIcon = tierInfo.icon;
  const isLegacy = !CURRENT_TIERS.includes(currentTier);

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
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
                <TierIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {tierInfo.name} Plan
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
                <CardDescription>{tierInfo.price}</CardDescription>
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
            {tierInfo.features.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {currentTier !== "full_service" && (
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
                max={500}
                value={truckCount}
                onChange={(e) => setTruckCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 h-8 rounded-md border border-input bg-background px-2 text-sm text-center"
              />
              <span className="text-xs text-slate-400">
                (auto-detected from your fleet)
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CURRENT_TIERS
                .filter((key) => {
                  if (isLegacy) return true;
                  const currentIdx = CURRENT_TIERS.indexOf(currentTier);
                  return CURRENT_TIERS.indexOf(key) > currentIdx;
                })
                .map((key) => {
                  const info = TIER_INFO[key];
                  const Icon = info.icon;
                  const isCurrent = key === currentTier;
                  return (
                    <Card key={key} className={`shadow-md hover:shadow-lg transition-shadow ${isCurrent ? "border-blue-300 bg-blue-50/30" : ""}`}>
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5 text-blue-600" />
                          <CardTitle className="text-lg">{info.name}</CardTitle>
                        </div>
                        <CardDescription className="text-lg font-semibold text-slate-900">
                          {info.price}
                        </CardDescription>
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
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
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
      {!billing?.stripe_customer_id && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900">Free trial active</p>
                <p className="text-sm text-amber-700 mt-1">
                  You&apos;re currently on the free trial. Upgrade to unlock managed filing, dedicated compliance support, and more.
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
