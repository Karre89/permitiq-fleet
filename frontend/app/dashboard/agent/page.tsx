"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  ChevronRight,
  Wrench,
} from "lucide-react";
import type { AgentEvent, FilingJob, FilingJobStatus } from "@/lib/supabase";
import { FILING_TYPE_LABELS, unresolvedFlags } from "@/lib/agent/types";

/** Display order: what needs a human first. */
const STATUS_ORDER: FilingJobStatus[] = [
  "awaiting_approval",
  "flagged",
  "escalated",
  "data_needed",
  "drafted",
  "approved",
  "submitted",
  "upcoming",
  "confirmed",
];

const STATUS_META: Record<FilingJobStatus, { label: string; badge: string }> = {
  upcoming: { label: "Upcoming", badge: "bg-slate-100 text-slate-700" },
  data_needed: { label: "Data Needed", badge: "bg-amber-100 text-amber-800" },
  drafted: { label: "Drafted", badge: "bg-blue-100 text-blue-800" },
  flagged: { label: "Flagged", badge: "bg-orange-100 text-orange-800" },
  awaiting_approval: { label: "Awaiting Approval", badge: "bg-indigo-100 text-indigo-800" },
  approved: { label: "Approved", badge: "bg-teal-100 text-teal-800" },
  submitted: { label: "Submitted", badge: "bg-cyan-100 text-cyan-800" },
  confirmed: { label: "Confirmed", badge: "bg-green-100 text-green-800" },
  escalated: { label: "Escalated", badge: "bg-red-100 text-red-800" },
};

function formatDate(d: string): string {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AgentBoardPage() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState<FilingJob[]>([]);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [truckPlates, setTruckPlates] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [setupPending, setSetupPending] = useState(false);
  const [noCompany, setNoCompany] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user?.company_id) {
      // No company profile yet: resolve loading into a real screen instead
      // of returning silently and leaving the spinner up forever.
      setNoCompany(true);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("filing_jobs")
        .select("*")
        .eq("company_id", user.company_id)
        .order("due_date", { ascending: true });

      if (error) {
        // Defensive: migration 010 not run yet — the table does not
        // exist. Show the setup state instead of crashing the board.
        console.error("Agent board: filing_jobs unavailable:", error.message);
        setSetupPending(true);
        setLoading(false);
        return;
      }

      setJobs((data || []) as FilingJob[]);

      const [{ data: eventData }, { data: truckData }] = await Promise.all([
        supabase
          .from("agent_events")
          .select("*")
          .eq("company_id", user.company_id)
          .order("created_at", { ascending: false })
          .limit(25),
        supabase
          .from("trucks")
          .select("id, license_plate")
          .eq("company_id", user.company_id),
      ]);
      setEvents((eventData || []) as AgentEvent[]);
      const plates: Record<string, string> = {};
      for (const t of truckData || []) plates[t.id] = t.license_plate;
      setTruckPlates(plates);
    } catch (err) {
      console.error("Agent board failed to load:", err);
      setSetupPending(true);
    } finally {
      setLoading(false);
    }
  }, [user?.company_id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (noCompany) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto p-3 bg-yellow-50 rounded-full w-fit">
              <Bot className="h-8 w-8 text-yellow-600" />
            </div>
            <CardTitle className="mt-2">Set up your company first</CardTitle>
            <CardDescription>
              The compliance agent works on your company&apos;s filings, and your
              account doesn&apos;t have a company profile yet. Add your company
              details and this board will show every filing the agent is
              preparing for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link
              href="/dashboard/company"
              className="text-blue-600 hover:underline text-sm font-medium"
            >
              Go to Company Setup →
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (setupPending) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto p-3 bg-blue-50 rounded-full w-fit">
              <Wrench className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="mt-2">Agent setup pending</CardTitle>
            <CardDescription>
              The compliance agent&apos;s database tables have not been created yet.
              Once migration <code className="font-mono text-xs">010_agent.sql</code> is
              run in Supabase, this board will show every filing the agent is
              preparing — drafts, flags, approvals, and confirmations.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-slate-500">
            Nothing is broken: the rest of PermitIQ works normally, and the agent
            cron reports the same setup state instead of failing.
          </CardContent>
        </Card>
      </div>
    );
  }

  const counts = new Map<FilingJobStatus, number>();
  for (const job of jobs) counts.set(job.status, (counts.get(job.status) || 0) + 1);
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-md">
          <Bot className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Compliance Agent</h1>
          <p className="text-sm text-slate-500">
            Filings the agent is gathering, drafting, and walking to approval.
            Every filing still gets a human approval and a human portal submission.
          </p>
        </div>
      </div>

      {/* Status counts */}
      <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
        {STATUS_ORDER.map((status) => (
          <div
            key={status}
            className="bg-white rounded-lg border border-slate-200 px-3 py-2 text-center"
          >
            <div className="text-xl font-bold text-slate-900">{counts.get(status) || 0}</div>
            <div className="text-[11px] leading-tight text-slate-500">
              {STATUS_META[status].label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Jobs by status */}
        <div className="lg:col-span-2 space-y-6">
          {jobs.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center text-slate-500">
                <FileText className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                No filing jobs yet. The agent opens a job when a filing deadline
                comes within its preparation window (45 days for IFTA, 60 for
                annual filings).
              </CardContent>
            </Card>
          )}

          {STATUS_ORDER.filter((s) => (counts.get(s) || 0) > 0).map((status) => (
            <Card key={status}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Badge className={STATUS_META[status].badge}>
                    {STATUS_META[status].label}
                  </Badge>
                  <span className="text-slate-400 font-normal text-sm">
                    {counts.get(status)} job{counts.get(status) === 1 ? "" : "s"}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 divide-y divide-slate-100">
                {jobs
                  .filter((j) => j.status === status)
                  .map((job) => {
                    const openFlags = unresolvedFlags(job).length;
                    const overdue = job.due_date < today && job.status !== "confirmed";
                    return (
                      <Link
                        key={job.id}
                        href={`/dashboard/agent/${job.id}`}
                        className="flex items-center gap-3 py-3 group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-900 group-hover:text-blue-700">
                            {FILING_TYPE_LABELS[job.filing_type]}
                            <span className="text-slate-400 font-normal"> · {job.period}</span>
                          </div>
                          <div className="text-sm text-slate-500 flex items-center gap-2 flex-wrap">
                            <span>
                              {job.truck_id
                                ? `Truck ${truckPlates[job.truck_id] || ""}`
                                : "Fleet-wide"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              Due {formatDate(job.due_date)}
                            </span>
                            {overdue && (
                              <span className="text-red-600 font-medium">Overdue</span>
                            )}
                            {job.asks_count > 0 && job.status === "data_needed" && (
                              <span>{job.asks_count} request{job.asks_count === 1 ? "" : "s"} sent</span>
                            )}
                          </div>
                        </div>
                        {openFlags > 0 && (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {openFlags}
                          </Badge>
                        )}
                        {job.status === "confirmed" && (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        )}
                        <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500" />
                      </Link>
                    );
                  })}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Activity feed */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Agent activity</CardTitle>
            <CardDescription>Everything the agent has done, newest first.</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {events.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No activity yet. The agent runs daily and logs every step here.
              </p>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {event.event_type}
                      </Badge>
                      <span className="text-xs text-slate-400">{timeAgo(event.created_at)}</span>
                    </div>
                    <p className="text-slate-600 mt-1 leading-snug">
                      {event.job_id ? (
                        <Link href={`/dashboard/agent/${event.job_id}`} className="hover:text-blue-700">
                          {event.message}
                        </Link>
                      ) : (
                        event.message
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
