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
  Truck,
  Sparkles,
} from "lucide-react";

interface CompanyBilling {
  subscription_tier: string;
  subscription_status: string;
  stripe_customer_id: string | null;
}

const TIER_INFO: Record<string, { name: string; price: string; features: string[]; icon: any }> = {
  starter: {
    name: "Starter",
    price: "$49/mo",
    icon: Truck,
    features: ["Up to 5 trucks", "Email reminders", "5GB storage"],
  },
  professional: {
    name: "Professional",
    price: "$149/mo",
    icon: Shield,
    features: ["Up to 25 trucks", "SMS + Email alerts", "50GB storage", "FMCSA lookup", "API access"],
  },
  enterprise: {
    name: "Enterprise",
    price: "$399/mo",
    icon: Sparkles,
    features: ["Unlimited trucks", "Priority support", "Unlimited storage", "Custom integrations"],
  },
};

export default function BillingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [billing, setBilling] = useState<CompanyBilling | null>(null);
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    if (!user?.company_id) return;
    const loadBilling = async () => {
      const { data } = await supabase
        .from("companies")
        .select("subscription_tier, subscription_status, stripe_customer_id")
        .eq("id", user.company_id)
        .single();
      setBilling(data);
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
        body: JSON.stringify({ plan, billing: "monthly" }),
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
      {currentTier !== "enterprise" && (
        <>
          <Separator />
          <div>
            <h2 className="text-xl font-semibold mb-4">Upgrade your plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(TIER_INFO)
                .filter(([key]) => {
                  const order = ["starter", "professional", "enterprise"];
                  return order.indexOf(key) > order.indexOf(currentTier);
                })
                .map(([key, info]) => {
                  const Icon = info.icon;
                  return (
                    <Card key={key} className="shadow-md hover:shadow-lg transition-shadow">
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
                        <Button
                          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
                          onClick={() => handleUpgrade(key)}
                        >
                          Upgrade to {info.name}
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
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
                  You&apos;re currently on the free Starter plan. Upgrade to unlock more trucks, SMS alerts, and advanced features.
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
