"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Clock, FileCheck as XCircle } from "lucide-react";

interface ComplianceChartProps {
  /**
   * Counts of open obligations (compliance deadlines plus tracked filings)
   * by how soon they are due. This chart only shows counts; the single
   * compliance score on the dashboard is the Fleet Compliance Score.
   */
  data: {
    onTrack: number;
    dueSoon: number;
    overdue: number;
    filed: number;
  };
}

export function ComplianceChart({ data }: ComplianceChartProps) {
  const total = data.onTrack + data.dueSoon + data.overdue + data.filed;
  const safeTotal = total || 1; // Prevent division by zero

  const segments = [
    {
      label: "Due in more than 30 days",
      value: data.onTrack,
      percentage: (data.onTrack / safeTotal) * 100,
      color: "bg-green-500",
      gradient: "from-green-400 to-green-600",
      icon: CheckCircle2,
      textColor: "text-green-700",
    },
    {
      label: "Due in 30 days or less",
      value: data.dueSoon,
      percentage: (data.dueSoon / safeTotal) * 100,
      color: "bg-yellow-500",
      gradient: "from-yellow-400 to-yellow-600",
      icon: Clock,
      textColor: "text-yellow-700",
    },
    {
      label: "Overdue",
      value: data.overdue,
      percentage: (data.overdue / safeTotal) * 100,
      color: "bg-red-500",
      gradient: "from-red-400 to-red-600",
      icon: AlertCircle,
      textColor: "text-red-700",
    },
    {
      label: "Filed",
      value: data.filed,
      percentage: (data.filed / safeTotal) * 100,
      color: "bg-blue-500",
      gradient: "from-blue-400 to-blue-600",
      icon: XCircle,
      textColor: "text-blue-700",
    },
  ];

  if (total === 0) {
    return (
      <p className="text-sm text-gray-500 py-6 text-center">
        No deadlines or filings tracked yet.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {/* Horizontal stacked bar chart */}
      <div className="relative h-12 rounded-full overflow-hidden bg-gray-100 shadow-inner">
        {segments.map((segment, idx) => {
          const widthPercentage = segment.percentage;
          const offset = segments
            .slice(0, idx)
            .reduce((sum, s) => sum + s.percentage, 0);

          if (widthPercentage === 0) return null;

          return (
            <motion.div
              key={segment.label}
              className={`absolute h-full bg-gradient-to-r ${segment.gradient} group cursor-pointer`}
              initial={{ width: 0, left: `${offset}%` }}
              animate={{ width: `${widthPercentage}%` }}
              transition={{ duration: 1, delay: idx * 0.1, ease: "easeOut" }}
              style={{ left: `${offset}%` }}
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />

              {/* Tooltip on hover */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
                {segment.label}: {segment.value} ({widthPercentage.toFixed(1)}%)
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend with animated icons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {segments.map((segment, idx) => (
          <motion.div
            key={segment.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 + 0.5, duration: 0.4 }}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <motion.div
              whileHover={{ scale: 1.2, rotate: 10 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className={`p-2 rounded-lg bg-gradient-to-br ${segment.gradient} shadow-md`}
            >
              <segment.icon className="h-4 w-4 text-white" />
            </motion.div>
            <div className="flex-1">
              <p className={`text-xs font-medium ${segment.textColor}`}>
                {segment.label}
              </p>
              <div className="flex items-baseline gap-1">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.7 }}
                  className="text-lg font-bold text-gray-900"
                >
                  {segment.value}
                </motion.p>
                <span className="text-xs text-gray-500">
                  ({segment.percentage.toFixed(0)}%)
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

    </div>
  );
}
