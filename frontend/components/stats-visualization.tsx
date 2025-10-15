"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatsVisualizationProps {
  label: string;
  value: number;
  previousValue?: number;
  color?: "blue" | "green" | "orange" | "red" | "purple";
  format?: "number" | "percent" | "currency";
}

export function StatsVisualization({
  label,
  value,
  previousValue,
  color = "blue",
  format = "number",
}: StatsVisualizationProps) {
  const colors = {
    blue: {
      gradient: "from-blue-500 to-blue-600",
      text: "text-blue-700",
      bg: "bg-blue-50",
      light: "bg-blue-100",
    },
    green: {
      gradient: "from-green-500 to-green-600",
      text: "text-green-700",
      bg: "bg-green-50",
      light: "bg-green-100",
    },
    orange: {
      gradient: "from-orange-500 to-orange-600",
      text: "text-orange-700",
      bg: "bg-orange-50",
      light: "bg-orange-100",
    },
    red: {
      gradient: "from-red-500 to-red-600",
      text: "text-red-700",
      bg: "bg-red-50",
      light: "bg-red-100",
    },
    purple: {
      gradient: "from-purple-500 to-purple-600",
      text: "text-purple-700",
      bg: "bg-purple-50",
      light: "bg-purple-100",
    },
  };

  const colorScheme = colors[color];

  // Calculate trend
  const trend =
    previousValue !== undefined
      ? ((value - previousValue) / previousValue) * 100
      : null;

  const formatValue = (val: number) => {
    switch (format) {
      case "percent":
        return `${val}%`;
      case "currency":
        return `$${val.toLocaleString()}`;
      default:
        return val.toLocaleString();
    }
  };

  const getTrendIcon = () => {
    if (trend === null) return null;
    if (trend > 0) return <TrendingUp className="h-3 w-3" />;
    if (trend < 0) return <TrendingDown className="h-3 w-3" />;
    return <Minus className="h-3 w-3" />;
  };

  const getTrendColor = () => {
    if (trend === null) return "";
    if (trend > 0) return "text-green-600";
    if (trend < 0) return "text-red-600";
    return "text-gray-600";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
      className={`relative overflow-hidden rounded-xl ${colorScheme.bg} p-4 border border-gray-200 hover:shadow-lg transition-all duration-300`}
    >
      {/* Animated background gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${colorScheme.gradient} opacity-5 animate-gradient`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">
            {label}
          </span>
          {trend !== null && (
            <div
              className={`flex items-center gap-1 text-xs font-medium ${getTrendColor()}`}
            >
              {getTrendIcon()}
              <span>{Math.abs(trend).toFixed(1)}%</span>
            </div>
          )}
        </div>

        {/* Animated value counter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className={`text-3xl font-extrabold ${colorScheme.text} mb-2`}
        >
          {formatValue(value)}
        </motion.div>

        {/* Progress bar visualization */}
        <div className={`h-1.5 rounded-full ${colorScheme.light} overflow-hidden`}>
          <motion.div
            className={`h-full bg-gradient-to-r ${colorScheme.gradient} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((value / (previousValue || value)) * 100, 100)}%` }}
            transition={{ delay: 0.4, duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * PREMIUM COMPONENT: Circular Progress Ring
 * Perfect for showing completion percentages
 */
interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export function CircularProgress({
  percentage,
  size = 120,
  strokeWidth = 8,
  color = "#3b82f6",
  label,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200"
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
          className="text-2xl font-bold"
          style={{ color }}
        >
          {percentage}%
        </motion.span>
        {label && (
          <span className="text-xs text-gray-600 mt-1">{label}</span>
        )}
      </div>
    </div>
  );
}
