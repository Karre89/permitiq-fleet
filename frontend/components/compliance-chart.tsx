"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Clock, XCircle } from "lucide-react";

interface ComplianceChartProps {
  data: {
    compliant: number;
    expiringSoon: number;
    overdue: number;
    pending: number;
  };
}

export function ComplianceChart({ data }: ComplianceChartProps) {
  const total = data.compliant + data.expiringSoon + data.overdue + data.pending;
  const safeTotal = total || 1; // Prevent division by zero

  const segments = [
    {
      label: "Compliant",
      value: data.compliant,
      percentage: (data.compliant / safeTotal) * 100,
      color: "bg-green-500",
      gradient: "from-green-400 to-green-600",
      icon: CheckCircle2,
      textColor: "text-green-700",
    },
    {
      label: "Expiring Soon",
      value: data.expiringSoon,
      percentage: (data.expiringSoon / safeTotal) * 100,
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
      label: "Pending",
      value: data.pending,
      percentage: (data.pending / safeTotal) * 100,
      color: "bg-gray-500",
      gradient: "from-gray-400 to-gray-600",
      icon: XCircle,
      textColor: "text-gray-700",
    },
  ];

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

      {/* Compliance Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-6 border-2 border-blue-200"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full blur-3xl opacity-30 animate-pulse-slow" />

        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700 mb-1">
              Overall Compliance Score
            </p>
            <div className="flex items-baseline gap-2">
              <motion.p
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
                className="text-4xl font-extrabold text-blue-900"
              >
                {total === 0 ? "100" : ((data.compliant / total) * 100).toFixed(0)}%
              </motion.p>
              <span className="text-sm text-blue-600">
                {data.compliant} of {total} compliant
              </span>
            </div>
          </div>

          {/* Mini circular indicator */}
          <div className="relative">
            <svg width="80" height="80" className="transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                className="text-blue-200"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                className="text-blue-600"
                initial={{ strokeDashoffset: 200 }}
                animate={{
                  strokeDashoffset: 200 - (200 * (data.compliant / safeTotal)),
                }}
                transition={{ delay: 1.3, duration: 1.5, ease: "easeOut" }}
                style={{
                  strokeDasharray: 200,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
