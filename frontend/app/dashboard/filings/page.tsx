"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { Filing } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Plus,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Zap,
  MoreVertical,
  Edit,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ComplianceTooltip } from "@/components/compliance-tooltip";
import { useToast } from "@/hooks/use-toast";

export default function FilingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [filings, setFilings] = useState<Filing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [filingToDelete, setFilingToDelete] = useState<string | null>(null);
  const [fileForMeDialogOpen, setFileForMeDialogOpen] = useState(false);
  const [fileForMeFiling, setFileForMeFiling] = useState<Filing | null>(null);
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // Detect File-for-Me payment success/cancel from Stripe redirect
  useEffect(() => {
    const status = searchParams.get("file_for_me");
    if (status === "success") {
      toast({
        title: "Payment successful!",
        description: "Your filing request has been submitted. We'll handle it within 2 business days.",
      });
      window.history.replaceState({}, "", "/dashboard/filings");
    } else if (status === "cancelled") {
      toast({
        variant: "destructive",
        title: "Payment cancelled",
        description: "Your filing request was not submitted.",
      });
      window.history.replaceState({}, "", "/dashboard/filings");
    }
  }, [searchParams, toast]);

  const loadFilings = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      let query = supabase
        .from("filings")
        .select("*")
        .eq("company_id", user.company_id);

      if (filter !== "all") {
        query = query.eq("status", filter);
      }

      const { data, error } = await query.order("expiration_date", { ascending: true });

      if (error) throw error;
      setFilings(data || []);
    } catch (err) {
      console.error("Failed to load filings:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, user?.company_id]);

  useEffect(() => {
    loadFilings();
  }, [loadFilings]);

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      filed: "default",
      expired: "destructive",
      expiring_soon: "outline",
    };
    return variants[status] || "default";
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      pending: Clock,
      filed: CheckCircle2,
      expired: AlertCircle,
      expiring_soon: Calendar,
    };
    return icons[status as keyof typeof icons] || Clock;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDaysUntil = (dateStr: string) => {
    const now = new Date();
    const target = new Date(dateStr);
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleDeleteClick = (filingId: string) => {
    setFilingToDelete(filingId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!filingToDelete) return;

    try {
      const { error } = await supabase
        .from("filings")
        .delete()
        .eq("id", filingToDelete);

      if (error) throw error;

      setFilings(filings.filter((f) => f.id !== filingToDelete));
      toast({
        title: "Filing deleted",
        description: "The filing has been successfully removed.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: err.message || "Failed to delete filing",
      });
    } finally {
      setDeleteDialogOpen(false);
      setFilingToDelete(null);
    }
  };

  const handleFileForMeClick = (filing: Filing) => {
    setFileForMeFiling(filing);
    setFileForMeDialogOpen(true);
  };

  const handleFileForMeConfirm = async () => {
    if (!fileForMeFiling || !user?.company_id) return;

    try {
      setSubmittingRequest(true);

      const { data: { session: authSession } } = await supabase.auth.getSession();
      const response = await fetch("/api/stripe/file-for-me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authSession?.access_token}`,
        },
        body: JSON.stringify({
          filing_id: fileForMeFiling.id,
          filing_type: fileForMeFiling.filing_type,
          expiration_date: fileForMeFiling.expiration_date,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create checkout");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: err.message || "Failed to start payment. Please try again.",
      });
      setSubmittingRequest(false);
      setFileForMeDialogOpen(false);
      setFileForMeFiling(null);
    }
  };

  // Calculate stats
  const stats = {
    total: filings.length,
    pending: filings.filter(f => f.status === "pending").length,
    filed: filings.filter(f => f.status === "filed").length,
    expiring: filings.filter(f => f.status === "expiring_soon").length,
    expired: filings.filter(f => f.status === "expired").length,
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Filings</h1>
          <p className="text-muted-foreground mt-2">Manage your fleet compliance filings</p>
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
              before managing filings.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      {/* Ambient Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-blue-400/10 via-indigo-400/10 to-purple-400/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-tl from-cyan-400/10 via-blue-400/10 to-indigo-400/10 rounded-full blur-3xl animate-pulse-slow animation-delay-2000" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="display-3 bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
            Filings
          </h1>
          <p className="body-emphasis text-slate-600 mt-2">Track and manage all your compliance filings</p>
        </div>
        <div className="flex gap-3">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/dashboard/filings/import">
              <Button variant="outline" className="shadow-md border-blue-300 hover:bg-blue-50">
                <FileText className="mr-2 h-4 w-4" />
                Import CSV
              </Button>
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/dashboard/filings/new">
              <Button className="shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 glow-blue">
                <Plus className="mr-2 h-4 w-4" />
                Add Filing
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards - Premium Animated */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { icon: FileText, label: "Total", value: stats.total, color: "blue", gradient: "from-blue-500 to-blue-600", bg: "bg-blue-50/30", border: "border-blue-200", text: "text-blue-700" },
          { icon: Clock, label: "Pending", value: stats.pending, color: "yellow", gradient: "from-yellow-500 to-yellow-600", bg: "bg-yellow-50/30", border: "border-yellow-200", text: "text-yellow-700" },
          { icon: CheckCircle2, label: "Filed", value: stats.filed, color: "green", gradient: "from-green-500 to-green-600", bg: "bg-green-50/30", border: "border-green-200", text: "text-green-700" },
          { icon: Calendar, label: "Expiring Soon", value: stats.expiring, color: "orange", gradient: "from-orange-500 to-orange-600", bg: "bg-orange-50/30", border: "border-orange-200", text: "text-orange-700" },
          { icon: AlertCircle, label: "Expired", value: stats.expired, color: "red", gradient: "from-red-500 to-red-600", bg: "bg-red-50/30", border: "border-red-200", text: "text-red-700" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
          >
            <Card className={`group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${stat.border} ${stat.bg} relative overflow-hidden`}>
              {/* Glow effect on hover */}
              <div className={`absolute -inset-0.5 bg-gradient-to-r ${stat.gradient} rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-500`} />

              <CardContent className="pt-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.gradient}`}>
                    <stat.icon className="h-4 w-4 text-white" />
                  </div>
                  {stat.value > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, delay: idx * 0.1 + 0.3 }}
                    >
                      <Zap className={`h-3 w-3 ${stat.text}`} />
                    </motion.div>
                  )}
                </div>
                <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
                  {stat.label}
                </div>
                <motion.div
                  className={`text-3xl font-extrabold ${stat.text}`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: idx * 0.1 + 0.2 }}
                >
                  {stat.value}
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* IFTA Quarter Awareness */}
      {(() => {
        const now = new Date();
        const month = now.getMonth();
        const year = now.getFullYear();
        // IFTA quarters: Q1 (Jan-Mar) due Apr 30, Q2 (Apr-Jun) due Jul 31, Q3 (Jul-Sep) due Oct 31, Q4 (Oct-Dec) due Jan 31 next year
        const quarters = [
          { q: "Q1", months: "Jan - Mar", deadline: new Date(year, 3, 30) },
          { q: "Q2", months: "Apr - Jun", deadline: new Date(year, 6, 31) },
          { q: "Q3", months: "Jul - Sep", deadline: new Date(year, 9, 31) },
          { q: "Q4", months: "Oct - Dec", deadline: new Date(year + 1, 0, 31) },
        ];
        const currentQ = quarters[Math.floor(month / 3)];
        const daysUntilDeadline = Math.ceil((currentQ.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const isUrgent = daysUntilDeadline <= 30;
        const hasIftaFiling = filings.some(f => f.filing_type === "ifta");

        return (
          <Card className={`${isUrgent ? "border-orange-300 bg-orange-50/50" : "border-indigo-200 bg-indigo-50/30"}`}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isUrgent ? "bg-gradient-to-br from-orange-500 to-orange-600" : "bg-gradient-to-br from-indigo-500 to-indigo-600"}`}>
                    <Calendar className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      IFTA {currentQ.q} ({currentQ.months} {year})
                    </p>
                    <p className={`text-xs ${isUrgent ? "text-orange-700" : "text-muted-foreground"}`}>
                      Due {currentQ.deadline.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                      {" "}— {daysUntilDeadline} day{daysUntilDeadline !== 1 ? "s" : ""} remaining
                    </p>
                  </div>
                </div>
                {!hasIftaFiling && (
                  <Link href="/dashboard/filings/new">
                    <Button size="sm" variant={isUrgent ? "default" : "outline"} className={isUrgent ? "bg-orange-600 hover:bg-orange-700" : ""}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add IFTA Filing
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={setFilter} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="filed">Filed</TabsTrigger>
          <TabsTrigger value="expiring_soon">Expiring Soon</TabsTrigger>
          <TabsTrigger value="expired">Expired</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filings List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="h-32 w-full animate-shimmer rounded-lg" />
            </motion.div>
          ))}
        </div>
      ) : filings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="shadow-2xl border-blue-200 bg-gradient-to-br from-white to-blue-50/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-20 animate-pulse-slow" />
            <CardContent className="py-12 relative z-10">
              <div className="text-center max-w-md mx-auto">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 mb-4 shadow-lg"
                >
                  <FileText className="h-12 w-12 text-white" />
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-xl font-bold mb-2 text-slate-900"
                >
                  {filter !== "all"
                    ? `No ${filter.replace("_", " ")} filings`
                    : "Ready to get compliant?"}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-slate-600 mb-6 leading-relaxed"
                >
                  {filter !== "all" ? (
                    `You don't have any ${filter.replace("_", " ")} filings at the moment. That's good news!`
                  ) : (
                    <>
                      Start tracking your compliance filings like <ComplianceTooltip term="IFTA">IFTA</ComplianceTooltip>,{" "}
                      <ComplianceTooltip term="UCR">UCR</ComplianceTooltip>, and{" "}
                      <ComplianceTooltip term="IRP">IRP</ComplianceTooltip>. We&apos;ll remind you before they expire!
                    </>
                  )}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col sm:flex-row gap-3 justify-center"
                >
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link href="/dashboard/filings/new">
                      <Button className="shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 glow-blue">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Your First Filing
                      </Button>
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="outline" className="border-blue-300 hover:bg-blue-50">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Learn About Filings
                    </Button>
                  </motion.div>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="grid gap-4">
          {filings.map((filing, idx) => {
            const StatusIcon = getStatusIcon(filing.status);
            const daysUntil = getDaysUntil(filing.expiration_date);
            const isUrgent = daysUntil <= 7 && daysUntil >= 0;

            return (
              <motion.div
                key={filing.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <Card
                  className={`group shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden ${
                    isUrgent ? "border-orange-300 bg-orange-50/20" : ""
                  }`}
                >
                  {/* Hover glow effect */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg blur opacity-0 group-hover:opacity-10 transition duration-500" />

                  <CardContent className="pt-6 relative">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <motion.div
                            whileHover={{ rotate: 10, scale: 1.1 }}
                            transition={{ type: "spring", stiffness: 400, damping: 10 }}
                            className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg shadow-md"
                          >
                            <FileText className="h-5 w-5 text-white" />
                          </motion.div>
                        <div>
                          <h3 className="text-xl font-semibold uppercase tracking-wide">
                            {filing.filing_type}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={getStatusBadgeVariant(filing.status)}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {filing.status.replace("_", " ")}
                            </Badge>
                            {isUrgent && (
                              <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
                                <Clock className="w-3 h-3 mr-1" />
                                Due in {daysUntil} days
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Filed Date</p>
                          <p className="font-medium">{formatDate(filing.filing_date)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Expiration Date</p>
                          <p className="font-medium">{formatDate(filing.expiration_date)}</p>
                        </div>
                        {filing.amount && (
                          <div>
                            <p className="text-muted-foreground">Amount</p>
                            <p className="font-medium">${filing.amount.toLocaleString()}</p>
                          </div>
                        )}
                        {filing.confirmation_number && (
                          <div>
                            <p className="text-muted-foreground">Confirmation #</p>
                            <p className="font-medium font-mono text-xs">{filing.confirmation_number}</p>
                          </div>
                        )}
                      </div>

                      {filing.notes && (
                        <p className="mt-3 text-sm text-muted-foreground bg-slate-50 p-3 rounded-md">
                          {filing.notes}
                        </p>
                      )}
                    </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/filings/${filing.id}/edit`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          {(filing.status === "pending" || filing.status === "expiring_soon" || filing.status === "expired") && (
                            <DropdownMenuItem
                              onClick={() => handleFileForMeClick(filing)}
                              className="text-indigo-600 focus:text-indigo-700"
                            >
                              <Sparkles className="mr-2 h-4 w-4" />
                              File For Me — $150
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(filing.id)}
                            className="text-red-600 focus:text-red-700"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                  </div>
                </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Filing</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this filing? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File For Me Dialog */}
      <Dialog open={fileForMeDialogOpen} onOpenChange={setFileForMeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              File For Me Service
            </DialogTitle>
            <DialogDescription>
              Let our compliance team handle this filing for you. We will file it within 2 business days.
            </DialogDescription>
          </DialogHeader>
          {fileForMeFiling && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Filing Type</p>
                  <p className="font-semibold uppercase">{fileForMeFiling.filing_type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expiration Date</p>
                  <p className="font-semibold">{formatDate(fileForMeFiling.expiration_date)}</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-indigo-50 border border-indigo-200">
                <span className="font-medium text-indigo-900">Service Fee</span>
                <span className="text-2xl font-bold text-indigo-900">$150</span>
              </div>
              <p className="text-xs text-muted-foreground">
                By requesting this service, you authorize our team to file on your behalf.
                You remain responsible for verifying the filing is completed correctly.
                See our <a href="/terms" className="underline">Terms of Service</a>.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setFileForMeDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleFileForMeConfirm}
              disabled={submittingRequest}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              {submittingRequest ? (
                <>
                  <Zap className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Request Filing Service
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}



