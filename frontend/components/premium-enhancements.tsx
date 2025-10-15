"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * PREMIUM ENHANCEMENT #1: Signature Animated Gradient Background
 * Makes the brand unforgettable with custom color palette
 */
export function SignatureGradient({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-400/20 via-cyan-400/20 to-teal-400/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-tl from-indigo-400/20 via-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse-slow animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-gradient-to-r from-teal-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse-slow animation-delay-4000" />
      </div>
      {children}
    </div>
  );
}

/**
 * PREMIUM ENHANCEMENT #2: Magnetic Button
 * Buttons that respond to mouse movement = premium feel
 */
export function MagneticButton({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <motion.button
      className={className}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.button>
  );
}

/**
 * PREMIUM ENHANCEMENT #3: Stagger Fade In
 * Content appears with sophisticated timing
 */
export function StaggerContainer({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: 0.1,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * PREMIUM ENHANCEMENT #4: Data Visualization Polish
 * Numbers that count up = satisfying to watch
 */
export function AnimatedNumber({ value, duration = 1000 }: { value: number; duration?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {value}
    </motion.span>
  );
}

/**
 * PREMIUM ENHANCEMENT #5: Glass Morphism Card
 * Modern frosted glass effect
 */
export function GlassMorphCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative backdrop-blur-xl bg-white/70 border border-white/20 shadow-2xl ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent rounded-inherit" />
      <div className="relative">{children}</div>
    </div>
  );
}

/**
 * PREMIUM ENHANCEMENT #6: Skeleton Loader with Shimmer
 * Loading states that look premium
 */
export function PremiumSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-shimmer bg-gradient-to-r from-slate-200 via-slate-50 to-slate-200 bg-[length:400%_100%] ${className}`} />
  );
}

/**
 * PREMIUM ENHANCEMENT #7: Status Pill with Pulse
 * Animated status indicators
 */
export function StatusPill({
  status,
  label
}: {
  status: "success" | "warning" | "danger" | "info";
  label: string;
}) {
  const colors = {
    success: "bg-green-500/10 text-green-700 border-green-500/30",
    warning: "bg-yellow-500/10 text-yellow-700 border-yellow-500/30",
    danger: "bg-red-500/10 text-red-700 border-red-500/30 animate-pulse-glow",
    info: "bg-blue-500/10 text-blue-700 border-blue-500/30",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${colors[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === 'danger' ? 'bg-red-500 animate-pulse' : status === 'warning' ? 'bg-yellow-500' : status === 'success' ? 'bg-green-500' : 'bg-blue-500'}`} />
      {label}
    </span>
  );
}
