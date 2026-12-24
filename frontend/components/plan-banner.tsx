import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, ArrowRight } from "lucide-react";
import { freeFirstTruckLine } from "@/lib/plans";

/**
 * Shown on the dashboard to companies on the free plan (no paid
 * subscription). The free plan has no clock: it is the free first truck,
 * forever, so this banner never shows a trial or an end date.
 */
export function PlanBanner() {
  return (
    <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50 shadow-lg">
      <CardContent className="py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-md">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-orange-900 mb-0.5">Free plan</p>
              <p className="text-xs text-orange-700">{freeFirstTruckLine}</p>
            </div>
          </div>
          <Link href="/pricing">
            <Button size="sm" className="shadow-md bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700">
              See paid plans
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
