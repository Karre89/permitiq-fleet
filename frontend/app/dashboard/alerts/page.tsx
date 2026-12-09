"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { Alert } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Bell,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  Mail,
  FileText,
  Truck,
  Calendar,
  Circle,
  CheckCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fileForMePrice, usd } from "@/lib/plans";

export default function AlertsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [fileForMeDialogOpen, setFileForMeDialogOpen] = useState(false);
  const [fileForMeAlert, setFileForMeAlert] = useState<Alert | null>(null);
  const [submittingRequest, setSubmittingRequest] = useState(false);

  const loadAlerts = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      let query = supabase
        .from("alerts")
        .select("*")
        .eq("company_id", user.company_id);

      if (filter === "unread") {
        query = query.eq("is_read", false);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      setAlerts(data || []);
    } catch (err) {
      console.error("Failed to load alerts:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, user?.company_id]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const markAsRead = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from("alerts")
        .update({ is_read: true })
        .eq("id", alertId);

      if (error) throw error;

      setAlerts(alerts.map(alert =>
        alert.id === alertId ? { ...alert, is_read: true } : alert
      ));

      toast({
        title: "Alert marked as read",
        description: "The alert has been marked as read.",
      });
    } catch (err) {
      console.error("Failed to mark alert as read:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to mark alert as read.",
      });
    }
  };

  const markAllAsRead = async () => {
    if (!user?.company_id) return;

    try {
      const { error } = await supabase
        .from("alerts")
        .update({ is_read: true })
        .eq("company_id", user.company_id)
        .eq("is_read", false);

      if (error) throw error;

      setAlerts(alerts.map(alert => ({ ...alert, is_read: true })));

      toast({
        title: "All alerts marked as read",
        description: "All alerts have been marked as read.",
      });
    } catch (err) {
      console.error("Failed to mark all alerts as read:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to mark all alerts as read.",
      });
    }
  };

  const handleFileForMeClick = (alert: Alert) => {
    setFileForMeAlert(alert);
    setFileForMeDialogOpen(true);
  };

  const handleFileForMeConfirm = async () => {
    if (!fileForMeAlert || !user?.company_id) return;

    try {
      setSubmittingRequest(true);

      const filingType = fileForMeAlert.alert_type === "filing_reminder" ? "filing" :
        fileForMeAlert.alert_type === "expiration_warning" ? "renewal" : "general";

      const { data: { session: authSession } } = await supabase.auth.getSession();
      const response = await fetch("/api/stripe/file-for-me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authSession?.access_token}`,
        },
        body: JSON.stringify({
          filing_id: fileForMeAlert.filing_id || null,
          filing_type: filingType,
          expiration_date: null,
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
      setFileForMeAlert(null);
    }
  };

  const isFilingAlert = (type: string) =>
    type === "filing_reminder" || type === "expiration_warning";

  const getPriorityBadgeVariant = (priority: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      low: "secondary",
      medium: "default",
      high: "outline",
      critical: "destructive",
    };
    return variants[priority] || "secondary";
  };

  const getPriorityIcon = (priority: string) => {
    const icons = {
      low: Info,
      medium: Bell,
      high: AlertTriangle,
      critical: AlertCircle,
    };
    return icons[priority as keyof typeof icons] || Info;
  };

  const getAlertTypeIcon = (type: string) => {
    const icons = {
      filing_reminder: FileText,
      expiration_warning: Calendar,
      truck_alert: Truck,
      system_notification: Bell,
    };
    return icons[type as keyof typeof icons] || Bell;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;
  const stats = {
    total: alerts.length,
    unread: unreadCount,
    critical: alerts.filter(a => a.priority === "critical").length,
    high: alerts.filter(a => a.priority === "high").length,
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
          <p className="text-muted-foreground mt-2">Stay informed about your fleet compliance</p>
        </div>
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-900">Setup Required</CardTitle>
            </div>
            <CardDescription className="text-yellow-800">
              Alerts will appear here once you set up your company profile.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
          <p className="text-muted-foreground mt-2">
            {unreadCount > 0 ? (
              <span className="flex items-center gap-2">
                <Circle className="h-3 w-3 fill-blue-600 text-blue-600" />
                {unreadCount} unread alert{unreadCount !== 1 ? 's' : ''}
              </span>
            ) : (
              "You're all caught up!"
            )}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllAsRead} variant="outline">
            <CheckCheck className="mr-2 h-4 w-4" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Liability Disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50/50 p-4">
        <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          Alerts are provided as a convenience to help you track compliance deadlines. Always verify filing dates and requirements independently. See our{" "}
          <a href="/terms" className="underline font-medium hover:text-blue-900">Terms of Service</a> for details.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Bell className="h-4 w-4" />
              <span>Total Alerts</span>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-blue-200 bg-blue-50/30">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-blue-700 mb-1">
              <Circle className="h-4 w-4 fill-current" />
              <span>Unread</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.unread}</div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-orange-200 bg-orange-50/30">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-orange-700 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span>High Priority</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">{stats.high}</div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-red-200 bg-red-50/30">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-red-700 mb-1">
              <AlertCircle className="h-4 w-4" />
              <span>Critical</span>
            </div>
            <div className="text-2xl font-bold text-red-900">{stats.critical}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={setFilter} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all">All Alerts</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Alerts List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <Card className="shadow-lg">
          <CardContent className="py-12">
            <div className="text-center">
              <div className="inline-flex p-4 rounded-full bg-slate-100 mb-4">
                <Bell className="h-12 w-12 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No alerts found</h3>
              <p className="text-muted-foreground">
                {filter === "unread"
                  ? "You have no unread alerts. Great job staying on top of things!"
                  : "You don't have any alerts yet. We'll notify you here when something needs your attention."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const PriorityIcon = getPriorityIcon(alert.priority);
            const TypeIcon = getAlertTypeIcon(alert.alert_type);

            return (
              <Card
                key={alert.id}
                className={`shadow-md hover:shadow-lg transition-all duration-200 ${
                  !alert.is_read ? "border-blue-300 bg-blue-50/30" : ""
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      alert.priority === "critical" ? "bg-gradient-to-br from-red-500 to-red-600" :
                      alert.priority === "high" ? "bg-gradient-to-br from-orange-500 to-orange-600" :
                      alert.priority === "medium" ? "bg-gradient-to-br from-blue-500 to-blue-600" :
                      "bg-gradient-to-br from-slate-400 to-slate-500"
                    }`}>
                      <PriorityIcon className="h-5 w-5 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={getPriorityBadgeVariant(alert.priority)}>
                              {alert.priority}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {alert.alert_type.replace("_", " ")}
                            </Badge>
                            {!alert.is_read && (
                              <Circle className="h-2 w-2 fill-blue-600 text-blue-600" />
                            )}
                          </div>
                          <p className="text-base font-medium text-slate-900 mb-1">
                            {alert.message}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            {formatDate(alert.created_at)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          {isFilingAlert(alert.alert_type) && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-indigo-700 border-indigo-300 hover:bg-indigo-50"
                              onClick={() => handleFileForMeClick(alert)}
                            >
                              <Sparkles className="h-4 w-4 mr-2" />
                              File For Me
                            </Button>
                          )}
                          {!alert.is_read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead(alert.id)}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Mark as Read
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
          {fileForMeAlert && (
            <div className="space-y-4 py-2">
              <div className="text-sm">
                <p className="text-muted-foreground">Alert</p>
                <p className="font-semibold">{fileForMeAlert.message}</p>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-indigo-50 border border-indigo-200">
                <span className="font-medium text-indigo-900">Service Fee</span>
                <span className="text-2xl font-bold text-indigo-900">{usd(fileForMePrice)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Government fees and taxes, where a filing has one, are separate and passed through at cost.
              </p>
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
              className="bg-brand hover:bg-brand-hover"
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




