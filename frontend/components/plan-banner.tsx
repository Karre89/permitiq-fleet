import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Lock, Zap, ArrowRight } from "lucide-react";

interface PlanBannerProps {
  currentPlan?: "free" | "starter" | "professional" | "enterprise";
}

export function PlanBanner({ currentPlan = "free" }: PlanBannerProps) {
  const plans = {
    free: {
      name: "Free",
      limit: "Deadline tracking",
      upgrade: "Upgrade to Managed and we file for you",
      color: "slate",
    },
    // Retired $15 plan: now the same as Free (see lib/plans.ts resolveTier).
    starter: {
      name: "Free",
      limit: "Deadline tracking",
      upgrade: "Upgrade to Managed and we file for you",
      color: "slate",
    },
    professional: {
      name: "Professional",
      limit: "Up to 25 trucks",
      upgrade: "Unlock unlimited trucks",
      color: "indigo",
    },
    enterprise: {
      name: "Enterprise",
      limit: "Unlimited",
      upgrade: null,
      color: "purple",
    },
  };

  const plan = plans[currentPlan];

  if (currentPlan === "enterprise") {
    return (
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50">
        <CardContent className="py-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-night-base flex items-center justify-center">
                <Crown className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm text-purple-900">{plan.name} Plan</p>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200">
                    Active
                  </Badge>
                </div>
                <p className="text-xs text-purple-700">{plan.limit} • Premium support</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50 shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-md">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <p className="font-bold text-sm text-orange-900">{plan.name} Plan</p>
                <Badge variant="outline" className="bg-white text-orange-700 border-orange-300 text-xs">
                  {plan.limit}
                </Badge>
              </div>
              <p className="text-xs text-orange-700">{plan.upgrade}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Locked feature preview */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/60 border border-orange-200">
              <Lock className="h-3.5 w-3.5 text-orange-600" />
              <span className="text-xs font-medium text-orange-700">Auto-Filing</span>
            </div>

            <Link href="/pricing">
              <Button size="sm" className="shadow-md bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700">
                Upgrade Now
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
