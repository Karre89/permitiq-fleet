"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Shield, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Truck, Filing, Document } from "@/lib/supabase";
import { calculateFleetCompliance, getScoreColor } from "@/lib/compliance";

interface FleetComplianceScoreProps {
  trucks: Truck[];
  filings: Filing[];
  documents: Document[];
}

export function FleetComplianceScore({
  trucks,
  filings,
  documents,
}: FleetComplianceScoreProps) {
  const fleet = useMemo(
    () => calculateFleetCompliance(trucks, filings, documents),
    [trucks, filings, documents],
  );

  // With no trucks there is nothing to score; show a dash, not 100%.
  const hasScore = fleet.totalTrucks > 0;
  const colors = hasScore
    ? getScoreColor(fleet.overall)
    : { text: "text-gray-400", border: "border-gray-200" };
  const circumference = 2 * Math.PI * 40;
  const strokeOffset =
    circumference - (circumference * (hasScore ? fleet.overall : 0)) / 100;

  return (
    <Card className={`shadow-lg ${colors.border} border-2`}>
      <CardContent className="py-6">
        <div className="flex items-center justify-between gap-6">
          {/* Left: Score + Label */}
          <div className="flex items-center gap-5">
            {/* Circular progress ring */}
            <div className="relative flex-shrink-0">
              <svg width="96" height="96" className="transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="7"
                  fill="none"
                  className="text-gray-200"
                />
                <motion.circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="7"
                  fill="none"
                  strokeLinecap="round"
                  className={colors.text}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: strokeOffset }}
                  transition={{ delay: 0.3, duration: 1.5, ease: "easeOut" }}
                  style={{ strokeDasharray: circumference }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.span
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                  className={`text-2xl font-extrabold ${colors.text}`}
                >
                  {hasScore ? `${fleet.overall}%` : "--"}
                </motion.span>
              </div>
            </div>

            {/* Label + description */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield className={`h-5 w-5 ${colors.text}`} />
                <h3 className="text-lg font-bold text-gray-900">
                  Fleet Compliance Score
                </h3>
              </div>
              <p className="text-sm text-gray-600">
                {fleet.totalTrucks === 0
                  ? "Add trucks to start tracking compliance"
                  : `Insurance and registration documents across ${fleet.totalTrucks} active truck${fleet.totalTrucks !== 1 ? "s" : ""}`}
              </p>
            </div>
          </div>

          {/* Right: Breakdown chips */}
          {fleet.totalTrucks > 0 && (
            <div className="hidden sm:flex items-center gap-3">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span className="text-xs font-semibold">
                  {fleet.fullyCompliant} Good
                </span>
              </motion.div>
              {fleet.needsAttention > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-700"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span className="text-xs font-semibold">
                    {fleet.needsAttention} Warning
                  </span>
                </motion.div>
              )}
              {fleet.critical > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 text-red-700"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span className="text-xs font-semibold">
                    {fleet.critical} Critical
                  </span>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
