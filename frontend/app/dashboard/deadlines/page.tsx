"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Truck,
  FileText,
  Shield,
  RefreshCw,
} from "lucide-react";
import type { ComplianceDeadline } from "@/lib/supabase";
import {
  getDeadlinePriority,
  DEADLINE_TYPE_INFO,
  DEADLINE_TEMPLATES,
  generateStandardDeadlines,
} from "@/lib/compliance-deadlines";

export default function DeadlinesPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [deadlines, setDeadlines] = useState<ComplianceDeadline[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Add form state
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("custom");
  const [newDueDate, setNewDueDate] = useState("");
  const [newRecurrence, setNewRecurrence] = useState("one_time");
  const [newDescription, setNewDescription] = useState("");

  const fetchDeadlines = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      const { data, error } = await supabase
        .from("compliance_deadlines")
        .select("*")
        .eq("company_id", user.company_id)
        .order("due_date", { ascending: true });

      if (error) throw error;

      // If no deadlines exist, seed standard deadlines directly
      if (!data || data.length === 0) {
        const { data: company } = await supabase
          .from("companies")
          .select("usdot_number")
          .eq("id", user.company_id)
          .maybeSingle();
        const standardDeadlines = generateStandardDeadlines(user.company_id, {
          usdot: company?.usdot_number ?? null,
        });
        const { error: seedError } = await supabase
          .from("compliance_deadlines")
          .insert(standardDeadlines);

        if (seedError) {
          console.error("Failed to seed deadlines:", seedError);
        }

        // Re-fetch after seeding
        const { data: seeded } = await supabase
          .from("compliance_deadlines")
          .select("*")
          .eq("company_id", user.company_id)
          .order("due_date", { ascending: true });

        setDeadlines(seeded || []);
      } else {
        setDeadlines(data);
      }
    } catch (err) {
      console.error("Failed to fetch deadlines:", err);
      toast({
        variant: "destructive",
        title: "Failed to load deadlines",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.company_id, toast]);

  useEffect(() => {
    fetchDeadlines();
  }, [fetchDeadlines]);

  const handleComplete = async (id: string) => {
    setActionLoading(id);
    try {
      // Get the deadline first
      const deadline = deadlines.find(d => d.id === id);
      if (!deadline) throw new Error("Not found");

      // Mark as completed
      const { error } = await supabase
        .from("compliance_deadlines")
        .update({ status: "completed", completed_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;

      // Auto-create next recurrence for recurring deadlines
      let nextDueDate: string | null = null;
      if (deadline.recurrence !== "one_time") {
        const { getNextRecurrence } = await import("@/lib/compliance-deadlines");
        nextDueDate = getNextRecurrence(deadline.deadline_type, deadline.due_date);
        if (nextDueDate && user?.company_id) {
          await supabase.from("compliance_deadlines").insert({
            company_id: user.company_id,
            deadline_type: deadline.deadline_type,
            title: deadline.title,
            description: deadline.description,
            due_date: nextDueDate,
            recurrence: deadline.recurrence,
            status: "upcoming",
          });
        }
      }

      toast({
        title: "Deadline completed",
        description: nextDueDate
          ? `Next occurrence created for ${nextDueDate}`
          : "No further recurrences.",
      });
      await fetchDeadlines();
    } catch {
      toast({ variant: "destructive", title: "Failed to complete deadline" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDismiss = async (id: string) => {
    setActionLoading(id);
    try {
      const { error } = await supabase
        .from("compliance_deadlines")
        .update({ status: "dismissed" })
        .eq("id", id);

      if (error) throw error;

      toast({ title: "Deadline dismissed" });
      await fetchDeadlines();
    } catch {
      toast({ variant: "destructive", title: "Failed to dismiss deadline" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleAdd = async () => {
    if (!newTitle.trim() || !newDueDate || !user?.company_id) {
      toast({ variant: "destructive", title: "Title and due date required" });
      return;
    }

    setActionLoading("add");
    try {
      const { error } = await supabase
        .from("compliance_deadlines")
        .insert({
          company_id: user.company_id,
          deadline_type: newType,
          title: newTitle.trim(),
          description: newDescription.trim() || null,
          due_date: newDueDate,
          recurrence: newRecurrence,
          status: "upcoming",
        });

      if (error) throw error;

      toast({ title: "Deadline added" });
      setNewTitle("");
      setNewDueDate("");
      setNewDescription("");
      setNewType("custom");
      setNewRecurrence("one_time");
      setShowAddForm(false);
      await fetchDeadlines();
    } catch {
      toast({ variant: "destructive", title: "Failed to add deadline" });
    } finally {
      setActionLoading(null);
    }
  };

  // Split deadlines into active vs completed/dismissed
  const activeDeadlines = deadlines.filter(
    (d) => d.status !== "completed" && d.status !== "dismissed"
  );
  const completedDeadlines = deadlines.filter(
    (d) => d.status === "completed" || d.status === "dismissed"
  );

  // Summary stats
  const overdueCount = activeDeadlines.filter((d) => {
    const p = getDeadlinePriority(d.due_date);
    return p.daysRemaining < 0;
  }).length;
  const urgentCount = activeDeadlines.filter((d) => {
    const p = getDeadlinePriority(d.due_date);
    return p.daysRemaining >= 0 && p.daysRemaining <= 7;
  }).length;
  const upcomingCount = activeDeadlines.filter((d) => {
    const p = getDeadlinePriority(d.due_date);
    return p.daysRemaining > 7 && p.daysRemaining <= 30;
  }).length;
  const onTrackCount = activeDeadlines.filter((d) => {
    const p = getDeadlinePriority(d.due_date);
    return p.daysRemaining > 30;
  }).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <CalendarClock className="h-8 w-8 text-blue-600" />
            Compliance Deadlines
          </h1>
          <p className="text-muted-foreground mt-1">
            Never miss a filing deadline. We track and alert you automatically.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDeadlines()}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-brand"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Deadline
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className={overdueCount > 0 ? "border-red-300 bg-red-50" : ""}>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 text-red-700 mb-1">
              <XCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Overdue</span>
            </div>
            <p className="text-2xl font-bold text-red-800">{overdueCount}</p>
          </CardContent>
        </Card>
        <Card className={urgentCount > 0 ? "border-orange-300 bg-orange-50" : ""}>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 text-orange-700 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">Due in 0 to 7 Days</span>
            </div>
            <p className="text-2xl font-bold text-orange-800">{urgentCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 text-yellow-700 mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Due in 8 to 30 Days</span>
            </div>
            <p className="text-2xl font-bold text-yellow-800">{upcomingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 text-green-700 mb-1">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-medium">More Than 30 Days</span>
            </div>
            <p className="text-2xl font-bold text-green-800">{onTrackCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Deadline Form */}
      {showAddForm && (
        <Card className="border-blue-200 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Add Custom Deadline</CardTitle>
            <CardDescription>
              Track any compliance requirement with automatic reminders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Oregon Weight-Mile Tax"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="due-date">Due Date</Label>
                <Input
                  id="due-date"
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                >
                  <option value="custom">Custom</option>
                  {DEADLINE_TEMPLATES.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="recurrence">Recurrence</Label>
                <select
                  id="recurrence"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={newRecurrence}
                  onChange={(e) => setNewRecurrence(e.target.value)}
                >
                  <option value="one_time">One-time</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annual">Annual</option>
                  <option value="biennial">Biennial</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                placeholder="Additional notes..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleAdd}
                disabled={actionLoading === "add"}
                className="bg-brand"
              >
                {actionLoading === "add" ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Plus className="h-4 w-4 mr-1" />
                )}
                Add Deadline
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Deadlines */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Active Deadlines
          </CardTitle>
          <CardDescription>
            {activeDeadlines.length} upcoming filing{activeDeadlines.length !== 1 ? "s" : ""} to track
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {activeDeadlines.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <CalendarClock className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No active deadlines</p>
              <p className="text-sm mt-1">Add a deadline or we&apos;ll auto-detect them from your filings.</p>
            </div>
          ) : (
            <div className="divide-y">
              {activeDeadlines.map((deadline) => {
                const priority = getDeadlinePriority(deadline.due_date);
                const typeInfo = DEADLINE_TYPE_INFO[deadline.deadline_type] || DEADLINE_TYPE_INFO.custom;

                return (
                  <div
                    key={deadline.id}
                    className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      priority.color === "red"
                        ? "bg-red-50/50"
                        : priority.color === "orange"
                        ? "bg-orange-50/30"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      {/* Priority indicator */}
                      <div
                        className={`w-1.5 h-12 rounded-full flex-shrink-0 ${
                          priority.color === "red"
                            ? "bg-red-500"
                            : priority.color === "orange"
                            ? "bg-orange-500"
                            : priority.color === "yellow"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                        }`}
                      />

                      {/* Icon */}
                      <div
                        className={`p-2 rounded-lg flex-shrink-0 ${
                          deadline.deadline_type === "ifta"
                            ? "bg-blue-100"
                            : deadline.deadline_type === "irp"
                            ? "bg-purple-100"
                            : deadline.deadline_type === "2290"
                            ? "bg-green-100"
                            : deadline.deadline_type === "ucr"
                            ? "bg-orange-100"
                            : "bg-slate-100"
                        }`}
                      >
                        {deadline.deadline_type === "ifta" ? (
                          <Truck className="h-4 w-4 text-blue-600" />
                        ) : deadline.deadline_type === "irp" ? (
                          <FileText className="h-4 w-4 text-purple-600" />
                        ) : (
                          <Shield className="h-4 w-4 text-slate-600" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">
                            {deadline.title}
                          </p>
                          <Badge variant="outline" className="text-xs flex-shrink-0">
                            {typeInfo.shortLabel}
                          </Badge>
                          {deadline.recurrence !== "one_time" && (
                            <Badge variant="secondary" className="text-xs flex-shrink-0">
                              {deadline.recurrence}
                            </Badge>
                          )}
                        </div>
                        {deadline.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {deadline.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right side: due date + actions */}
                    <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {new Date(deadline.due_date + "T00:00:00").toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <p
                          className={`text-xs font-medium ${
                            priority.color === "red"
                              ? "text-red-600"
                              : priority.color === "orange"
                              ? "text-orange-600"
                              : priority.color === "yellow"
                              ? "text-yellow-600"
                              : "text-green-600"
                          }`}
                        >
                          {priority.daysRemaining < 0
                            ? `${Math.abs(priority.daysRemaining)} days overdue`
                            : priority.daysRemaining === 0
                            ? "Due today"
                            : priority.daysRemaining === 1
                            ? "Due tomorrow"
                            : `${priority.daysRemaining} days left`}
                        </p>
                      </div>

                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => handleComplete(deadline.id)}
                          disabled={actionLoading === deadline.id}
                        >
                          {actionLoading === deadline.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-slate-400 hover:text-slate-600"
                          onClick={() => handleDismiss(deadline.id)}
                          disabled={actionLoading === deadline.id}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed/Dismissed */}
      {completedDeadlines.length > 0 && (
        <Card>
          <CardHeader
            className="cursor-pointer"
            onClick={() => setShowCompleted(!showCompleted)}
          >
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <CheckCircle2 className="h-4 w-4" />
                Completed ({completedDeadlines.length})
              </span>
              {showCompleted ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </CardTitle>
          </CardHeader>
          {showCompleted && (
            <CardContent className="p-0 border-t">
              <div className="divide-y">
                {completedDeadlines.map((deadline) => {
                  const typeInfo = DEADLINE_TYPE_INFO[deadline.deadline_type] || DEADLINE_TYPE_INFO.custom;
                  return (
                    <div
                      key={deadline.id}
                      className="p-4 flex items-center justify-between opacity-60"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium line-through">
                            {deadline.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {typeInfo.shortLabel} &middot; Due {deadline.due_date}
                            {deadline.completed_at &&
                              ` &middot; Completed ${new Date(deadline.completed_at).toLocaleDateString()}`}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          deadline.status === "completed"
                            ? "text-green-600"
                            : "text-slate-400"
                        }
                      >
                        {deadline.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
