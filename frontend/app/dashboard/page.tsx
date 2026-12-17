"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { Filing, Alert } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Clock,
  Truck,
  Bell,
  Plus,
  ArrowRight,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Upload,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Building,
  Filter,
  Activity,
} from "lucide-react";
import { OnboardingTour } from "@/components/onboarding-tour";
import { PlanBanner } from "@/components/plan-banner";
import { ComplianceChart } from "@/components/compliance-chart";
import { FleetComplianceScore } from "@/components/fleet-compliance-score";
import type { Truck as TruckType, Document as DocType } from "@/lib/supabase";
import { DEADLINE_TYPE_INFO, daysUntilDue } from "@/lib/compliance-deadlines";

/**
 * One open obligation shown on the dashboard: a compliance deadline, or a
 * tracked filing with an expiration date that no deadline already covers.
 * Every widget on this page reads this one list, so they cannot disagree.
 */
interface Obligation {
  id: string;
  label: string;
  dueDate: string; // YYYY-MM-DD
  days: number; // calendar days until due; negative when overdue
  href: string;
}

interface DashboardStats {
  open_obligations: number;
  due_soon: number; // due in 0 to 30 days
  overdue: number;
  on_track: number; // due in more than 30 days
  completed: number; // completed deadlines plus filed filings
  total_trucks: number;
  unread_alerts: number;
}

// Premium KPI Card with micro-interactions and gradients
const KpiCard = ({
  title,
  value,
  icon: Icon,
  color = "blue",
  href,
  subtitle,
}: {
  title: string;
  value: number;
  icon: any;
  color?: "blue" | "yellow" | "green" | "red" | "gray";
  href?: string;
  subtitle?: string;
}) => {
  const colorClasses = {
    blue: {
      bg: "from-blue-500 to-blue-600",
      text: "text-blue-700",
      iconBg: "bg-blue-100",
      gradient: "from-white to-blue-50",
      glow: "hover:shadow-blue-200"
    },
    yellow: {
      bg: "from-yellow-500 to-yellow-600",
      text: "text-yellow-700",
      iconBg: "bg-yellow-100",
      gradient: "from-white to-yellow-50",
      glow: "hover:shadow-yellow-200"
    },
    green: {
      bg: "from-green-500 to-green-600",
      text: "text-green-700",
      iconBg: "bg-green-100",
      gradient: "from-white to-green-50",
      glow: "hover:shadow-green-200"
    },
    red: {
      bg: "from-red-500 to-red-600",
      text: "text-red-700",
      iconBg: "bg-red-100",
      gradient: "from-white to-red-50",
      glow: "hover:shadow-red-200"
    },
    gray: {
      bg: "from-gray-500 to-gray-600",
      text: "text-gray-700",
      iconBg: "bg-gray-100",
      gradient: "from-white to-slate-50",
      glow: "hover:shadow-slate-200"
    },
  };

  const colors = colorClasses[color];

  const CardWrapper = href ? Link : 'div';
  const cardProps = href ? { href } : {};

  const content = (
    <div className="relative group">
      {/* Glow effect on hover */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${colors.bg} rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500`} />

      {/* Glass card */}
      <Card className={`relative cursor-pointer transition-all duration-300 border glass-card hover:shadow-2xl hover:-translate-y-2`}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <motion.div
              className={`p-3 rounded-2xl ${colors.iconBg}`}
              whileHover={{ scale: 1.15, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Icon className={`h-6 w-6 ${colors.text}`} />
            </motion.div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <motion.p
                  className={`text-3xl font-extrabold ${colors.text}`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                >
                  {value}
                </motion.p>
              </div>
              {subtitle && (
                <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [obligations, setObligations] = useState<Obligation[]>([]);
  const [allFilingsData, setAllFilingsData] = useState<Filing[]>([]);
  const [allTrucks, setAllTrucks] = useState<TruckType[]>([]);
  const [allDocuments, setAllDocuments] = useState<DocType[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      const [filingsResult, deadlinesResult, trucksResult, docsResult, alertsCount, alertsResult] = await Promise.all([
        supabase.from("filings").select("*").eq("company_id", user.company_id),
        supabase
          .from("compliance_deadlines")
          .select("id, deadline_type, title, due_date, status, filing_id")
          .eq("company_id", user.company_id),
        supabase.from("trucks").select("*").eq("company_id", user.company_id).eq("status", "active"),
        supabase.from("documents").select("*").eq("company_id", user.company_id),
        supabase.from("alerts").select("*", { count: "exact", head: true }).eq("company_id", user.company_id).eq("is_read", false),
        supabase
          .from("alerts")
          .select("*")
          .eq("company_id", user.company_id)
          .eq("is_read", false)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (filingsResult.error) throw filingsResult.error;
      if (deadlinesResult.error) throw deadlinesResult.error;

      const allFilings: Filing[] = filingsResult.data || [];
      const deadlines = deadlinesResult.data || [];
      const now = new Date();

      const openDeadlines = deadlines.filter(
        (d) => d.status !== "completed" && d.status !== "dismissed",
      );
      // A deadline linked to a filing already represents that filing.
      const linkedFilingIds = new Set(deadlines.map((d) => d.filing_id).filter(Boolean));

      const list: Obligation[] = [
        ...openDeadlines.map((d) => ({
          id: `deadline-${d.id}`,
          label: DEADLINE_TYPE_INFO[d.deadline_type]?.label ?? d.title,
          dueDate: d.due_date,
          days: daysUntilDue(d.due_date, now),
          href: "/dashboard/deadlines",
        })),
        ...allFilings
          .filter((f) => f.expiration_date && !linkedFilingIds.has(f.id))
          .map((f) => ({
            id: `filing-${f.id}`,
            label: f.filing_type,
            dueDate: f.expiration_date.slice(0, 10),
            days: daysUntilDue(f.expiration_date, now),
            href: `/dashboard/filings/${f.id}`,
          })),
      ].sort((x, y) => x.days - y.days);

      setObligations(list);
      setAllFilingsData(allFilings);
      setAllTrucks(trucksResult.data || []);
      setAllDocuments(docsResult.data || []);
      setRecentAlerts(alertsResult.data || []);
      setStats({
        open_obligations: list.length,
        due_soon: list.filter((o) => o.days >= 0 && o.days <= 30).length,
        overdue: list.filter((o) => o.days < 0).length,
        on_track: list.filter((o) => o.days > 30).length,
        completed:
          deadlines.filter((d) => d.status === "completed").length +
          allFilings.filter((f) => f.status === "filed").length,
        total_trucks: trucksResult.data?.length || 0,
        unread_alerts: alertsCount.count || 0,
      });
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.company_id]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Overdue and due within 30 days, soonest first. Feeds the next-due
  // strip, the 30-day widget, the action table and the greeting.
  const actionNeeded = useMemo(
    () => obligations.filter((o) => o.days <= 30),
    [obligations],
  );
  const nextDue = actionNeeded[0] ?? null;

  // Fetch real company info from database
  const [companyInfo, setCompanyInfo] = useState<{ name: string; usdot: string; trucks: number } | null>(null);

  useEffect(() => {
    if (!user?.company_id) return;
    const fetchCompany = async () => {
      const { data } = await supabase
        .from("companies")
        .select("name, usdot_number")
        .eq("id", user.company_id)
        .single();
      if (data) {
        setCompanyInfo({
          name: data.name,
          usdot: data.usdot_number,
          trucks: stats?.total_trucks || 0,
        });
      }
    };
    fetchCompany();
  }, [user?.company_id, stats?.total_trucks]);

  const formatDays = (days: number) => {
    if (days < 0) return `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} overdue`;
    if (days === 0) return "Due today";
    if (days === 1) return "Due tomorrow";
    return `Due in ${days} days`;
  };

  const formatDate = (dateStr: string) => {
    // Read YYYY-MM-DD as a calendar day, not UTC midnight.
    return new Date(dateStr.slice(0, 10) + "T00:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  // Personalized greeting
  const getGreeting = () => {
    const name = user?.full_name || "there";
    const overdue = stats?.overdue || 0;
    const dueSoon = stats?.due_soon || 0;
    const plural = (n: number) => (n === 1 ? "deadline" : "deadlines");

    if (overdue > 0) {
      return `${name}, you have ${overdue} overdue ${plural(overdue)} that need attention now.`;
    }
    if (dueSoon > 0) {
      return `${name}, you have ${dueSoon} ${plural(dueSoon)} due in the next 30 days.`;
    }
    if ((stats?.open_obligations || 0) === 0) {
      return `Welcome back, ${name}. No deadlines are tracked yet.`;
    }
    return `Welcome back, ${name}. Nothing is due in the next 30 days.`;
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Welcome to PermitIQ Fleet</p>
        </div>
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-900">Setup Required</CardTitle>
            </div>
            <CardDescription className="text-yellow-800">
              Please{" "}
              <Link href="/dashboard/company" className="underline font-medium hover:text-yellow-900">
                set up your company profile
              </Link>{" "}
              to get started with your dashboard.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-96 mt-2" />
        </div>
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      {/* Ambient Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-cyan-400/10 via-blue-400/10 to-indigo-400/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-tl from-blue-400/10 via-indigo-400/10 to-purple-400/10 rounded-full blur-3xl animate-pulse-slow animation-delay-2000" />
      </div>

      {/* Onboarding Tour */}
      <OnboardingTour />

      {/* Plan Banner - Shows current plan and upgrade options */}
      <PlanBanner currentPlan="free" />

      {/* Company Context Strip */}
      {companyInfo && (
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="py-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-night-base flex items-center justify-center">
                    <Building className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{companyInfo.name}</p>
                    <p className="text-xs text-slate-600">USDOT {companyInfo.usdot}</p>
                  </div>
                </div>
                <Separator orientation="vertical" className="h-8" />
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-blue-600" />
                    <span className="font-medium">{companyInfo.trucks}</span>
                    <span className="text-slate-600">active {companyInfo.trucks === 1 ? 'truck' : 'trucks'}</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-blue-700 hover:text-blue-900">
                <Link href="/dashboard/company">
                  View Profile <ChevronRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personalized Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="display-3 text-slate-900">
          Dashboard
        </h1>
        <p className="body-emphasis text-slate-600 mt-2">
          {getGreeting()}
        </p>
      </motion.div>

      {/* Next Due Countdown Strip */}
      {nextDue && (
        <Card className={`border-2 ${nextDue.days < 0 ? 'border-red-500 bg-red-50' : 'border-orange-500 bg-orange-50'}`}>
          <CardContent className="py-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                {nextDue.days < 0 ? (
                  <AlertTriangle className="h-6 w-6 text-red-600 animate-pulse" />
                ) : (
                  <Clock className="h-6 w-6 text-orange-600" />
                )}
                <div>
                  <p className={`font-semibold ${nextDue.days < 0 ? 'text-red-900' : 'text-orange-900'}`}>
                    {nextDue.days < 0 ? 'OVERDUE' : 'Next Due'}: {nextDue.label}
                  </p>
                  <p className={`text-sm ${nextDue.days < 0 ? 'text-red-700' : 'text-orange-700'}`}>
                    {formatDays(nextDue.days)} ({formatDate(nextDue.dueDate)})
                  </p>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button asChild className={`${nextDue.days < 0 ? 'bg-red-600 hover:bg-red-700 glow-red' : 'bg-orange-600 hover:bg-orange-700 glow-orange'} shadow-lg`}>
                  <Link href={nextDue.href}>
                    View <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards - Mobile optimized 2x2 grid, desktop 1x4 */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <KpiCard
          title="Open Deadlines"
          value={stats?.open_obligations || 0}
          icon={FileText}
          color="blue"
          subtitle="Deadlines and tracked filings"
          href="/dashboard/deadlines"
        />
        <KpiCard
          title="Due in 30 Days"
          value={stats?.due_soon || 0}
          icon={Clock}
          color="yellow"
          subtitle="Due in 0 to 30 days"
          href="/dashboard/deadlines"
        />
        <KpiCard
          title="Overdue"
          value={stats?.overdue || 0}
          icon={AlertTriangle}
          color="red"
          subtitle="Past the due date"
          href="/dashboard/deadlines"
        />
        <KpiCard
          title="Active Trucks"
          value={stats?.total_trucks || 0}
          icon={Truck}
          color="green"
          subtitle="Fleet vehicles"
          href="/dashboard/trucks"
        />
      </div>

      {/* Fleet Compliance Score */}
      {!loading && (
        <FleetComplianceScore
          trucks={allTrucks}
          filings={allFilingsData}
          documents={allDocuments}
        />
      )}

      {/* 30-Day Timeline Widget */}
      <Card className="shadow-lg border-indigo-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-600" />
                Upcoming Deadlines (30 Days)
              </CardTitle>
              <CardDescription>Filing timeline and projections</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {actionNeeded.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-10 bg-gradient-to-br from-green-50 to-teal-50 rounded-xl border-2 border-green-200 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-teal-400/10" />
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="relative z-10"
              >
                <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-3 drop-shadow-md" />
              </motion.div>
              <h4 className="text-lg font-bold text-green-900 mb-1 relative z-10">Nothing due in the next 30 days</h4>
              <p className="text-sm text-green-700 relative z-10">
                {(stats?.open_obligations || 0) > 0
                  ? `Next deadline: ${obligations[0].label}, ${formatDate(obligations[0].dueDate)}.`
                  : "No deadlines are tracked yet."}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {actionNeeded.slice(0, 5).map((item) => {
                const days = item.days;
                const isOverdue = days < 0;
                const isCritical = days <= 7 && days >= 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-gradient-to-r from-white to-slate-50 hover:to-slate-100 transition-colors"
                  >
                    <div className={`flex items-center justify-center w-16 h-16 rounded-xl ${
                      isOverdue ? 'bg-red-100' : isCritical ? 'bg-orange-100' : 'bg-blue-100'
                    }`}>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${
                          isOverdue ? 'text-red-700' : isCritical ? 'text-orange-700' : 'text-blue-700'
                        }`}>
                          {isOverdue ? '-' : ''}{Math.abs(days)}
                        </div>
                        <div className={`text-[10px] uppercase ${
                          isOverdue ? 'text-red-600' : isCritical ? 'text-orange-600' : 'text-blue-600'
                        }`}>
                          days
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{item.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.dueDate)}
                        {isOverdue && <span className="text-red-600 font-medium ml-1">(Overdue)</span>}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={item.href}>
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Compliance Overview Chart */}
      {stats && (
        <Card className="shadow-lg border-indigo-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              Compliance Overview
            </CardTitle>
            <CardDescription>Open deadlines by due date, plus completed ones</CardDescription>
          </CardHeader>
          <CardContent>
            <ComplianceChart
              data={{
                onTrack: stats.on_track,
                dueSoon: stats.due_soon,
                overdue: stats.overdue,
                filed: stats.completed,
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expiring Soon Table - 2/3 width */}
        <Card className="shadow-lg lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Expiring & Overdue
                  {actionNeeded.length > 0 && (
                    <Badge variant="destructive" className="animate-pulse">
                      {actionNeeded.length}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>Overdue or due in the next 30 days</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/deadlines">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {actionNeeded.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-12 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 relative overflow-hidden"
              >
                {/* Celebration glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10 animate-pulse-slow" />

                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: 3, duration: 0.5 }}
                  className="relative z-10"
                >
                  <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4 drop-shadow-lg" />
                </motion.div>

                <h3 className="text-2xl font-bold text-green-900 mb-2 relative z-10">Nothing overdue or due soon</h3>
                <p className="text-lg text-green-700 mb-4 relative z-10">
                  No deadline is overdue or due in the next 30 days.
                </p>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative z-10">
                  <Button variant="outline" size="sm" asChild className="border-2 border-green-600 text-green-700 hover:bg-green-100 shadow-lg">
                    <Link href="/dashboard/filings/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Plan ahead — add next filing
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            ) : (
              <div className="space-y-2">
                {actionNeeded.slice(0, 10).map((item) => {
                  const days = item.days;
                  const isOverdue = days < 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                        isOverdue ? 'border-red-200 bg-red-50 hover:bg-red-100' : 'border-orange-200 bg-orange-50 hover:bg-orange-100'
                      }`}
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{item.label}</p>
                        <p className={`text-xs ${isOverdue ? 'text-red-700' : 'text-orange-700'}`}>
                          {formatDays(days)} • {formatDate(item.dueDate)}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" asChild className={isOverdue ? 'text-red-700 hover:text-red-900' : 'text-orange-700 hover:text-orange-900'}>
                        <Link href={item.href}>
                          Open <ChevronRight className="ml-1 h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Feed - 1/3 width */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Last 5 actions</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Mock activity feed - would come from backend */}
              {/* Dynamic activity based on actual data */}
              {nextDue && (
                <div className="flex gap-3 items-start">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{nextDue.label} tracked</p>
                    <p className="text-xs text-muted-foreground">
                      Due {formatDate(nextDue.dueDate)}
                    </p>
                  </div>
                </div>
              )}

              {stats?.total_trucks && stats.total_trucks > 0 && (
                <div className="flex gap-3 items-start">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Truck className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Fleet: {stats.total_trucks} active truck{stats.total_trucks > 1 ? 's' : ''}</p>
                    <p className="text-xs text-muted-foreground">Updated recently</p>
                  </div>
                </div>
              )}

              {recentAlerts.length > 0 && (
                <div className="flex gap-3 items-start">
                  <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Bell className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Alert: {recentAlerts[0].message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(recentAlerts[0].created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              <div className="text-center pt-2">
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700" asChild>
                  <Link href="/dashboard/alerts">
                    View all activity <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Micro-upsell */}
            <div className="mt-6 p-3 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-900">Want us to auto-renew filings?</p>
                  <p className="text-xs text-green-700 mt-1">Enable Auto-Filing and never miss a deadline</p>
                  <Button size="sm" variant="outline" className="mt-2 border-green-600 text-green-700 hover:bg-green-100" asChild>
                    <Link href="/dashboard/billing">
                      Enable Auto-Filing <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - Desktop: Frosted bar, Mobile: FAB */}
      {/* Desktop Quick Actions Bar */}
      <div className="hidden sm:block sticky bottom-4 z-10">
        <Card className="shadow-2xl border-2 border-blue-500/20 bg-gradient-to-r from-blue-50/90 to-indigo-50/90 backdrop-blur-xl">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-night-base flex items-center justify-center shadow-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-900">Quick Actions</p>
                  <p className="text-xs text-slate-500">Most-used features</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button asChild className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-brand">
                  <Link href="/dashboard/filings/new">
                    <FileText className="mr-2 h-4 w-4" />
                    Add Filing
                  </Link>
                </Button>
                <Button variant="outline" asChild className="border-2 hover:border-blue-600 hover:bg-blue-50 transition-all duration-300">
                  <Link href="/dashboard/trucks/new">
                    <Truck className="mr-2 h-4 w-4" />
                    Add Truck
                  </Link>
                </Button>
                <Button variant="outline" asChild className="border-2 hover:border-blue-600 hover:bg-blue-50 transition-all duration-300">
                  <Link href="/dashboard/filings">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Doc
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile FAB - Floating Action Button */}
      <div className="sm:hidden fixed bottom-6 right-6 z-50 flex flex-col-reverse gap-3 items-end">
        {/* Primary FAB */}
        <Link href="/dashboard/filings/new">
          <button className="group h-16 w-16 rounded-full bg-brand shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center">
            <Plus className="h-8 w-8 text-white transition-transform group-hover:rotate-90 duration-300" />
          </button>
        </Link>

        {/* Secondary actions - expandable */}
        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link href="/dashboard/trucks/new">
            <button className="h-12 w-12 rounded-full bg-white shadow-lg border-2 border-blue-200 hover:border-blue-400 transition-all duration-200 flex items-center justify-center hover:scale-105">
              <Truck className="h-5 w-5 text-blue-600" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}



