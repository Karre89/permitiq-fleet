"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  ClipboardList,
  History,
  Send,
} from "lucide-react";
import type { AgentEvent, FilingJob } from "@/lib/supabase";
import type { IftaReturn } from "@/lib/ifta";
import { FILING_TYPE_LABELS, unresolvedFlags } from "@/lib/agent/types";

function formatDate(d: string): string {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function money(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

interface DataPacket {
  kind: "data_packet";
  company?: Record<string, unknown>;
  trucks?: Array<Record<string, unknown>>;
  truckCount?: number;
  checklist?: string[];
  computed?: { fee?: number; bracket?: string; fleetSize?: number; warnings?: string[] };
  distanceRecords?: Array<{ jurisdiction: string; miles: number; fuel_gallons: number }>;
  notes?: string[];
  taxYear?: string;
}

export default function AgentJobDetailPage() {
  const params = useParams();
  const jobId = params.id as string;
  const { user } = useAuth();
  const { toast } = useToast();

  const [job, setJob] = useState<FilingJob | null>(null);
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [truckPlate, setTruckPlate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [setupPending, setSetupPending] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [noCompany, setNoCompany] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmationRef, setConfirmationRef] = useState("");

  const fetchJob = useCallback(async () => {
    if (!user?.company_id) {
      setNoCompany(true);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("filing_jobs")
      .select("*")
      .eq("id", jobId)
      .eq("company_id", user.company_id)
      .maybeSingle();

    if (error) {
      console.error("Agent job: filing_jobs unavailable:", error.message);
      setSetupPending(true);
      setLoading(false);
      return;
    }
    if (!data) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const typed = data as FilingJob;
    setJob(typed);

    const [{ data: eventData }, truckRes] = await Promise.all([
      supabase
        .from("agent_events")
        .select("*")
        .eq("job_id", jobId)
        .order("created_at", { ascending: false }),
      typed.truck_id
        ? supabase.from("trucks").select("license_plate").eq("id", typed.truck_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    setEvents((eventData || []) as AgentEvent[]);
    setTruckPlate((truckRes.data as { license_plate?: string } | null)?.license_plate ?? null);
    setLoading(false);
  }, [jobId, user?.company_id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const callAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setActionLoading(action);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch("/api/agent/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({ action, jobId, ...extra }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Action failed");
      }
      toast({ title: "Done", description: `Job is now ${payload.status}.` });
      setConfirmationRef("");
      await fetchJob();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Action failed",
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setActionLoading(null);
    }
  };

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
              <Wrench className="h-8 w-8 text-yellow-600" />
            </div>
            <CardTitle className="mt-2">Set up your company first</CardTitle>
            <CardDescription>
              The compliance agent works on your company&apos;s filings, and your
              account doesn&apos;t have a company profile yet, so this filing job
              can&apos;t be shown yet. Add your company details and the agent
              board will show every filing the agent is preparing for you.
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
              The compliance agent&apos;s tables (migration 010_agent.sql) have not
              been created yet, so this filing job can&apos;t be loaded.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (notFound || !job) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <p className="text-slate-500 mb-4">This filing job could not be found.</p>
        <Link href="/dashboard/agent">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to the agent board
          </Button>
        </Link>
      </div>
    );
  }

  const payload = (job.draft_payload || {}) as Record<string, unknown>;
  const iftaReturn =
    payload.kind === "ifta_return" ? (payload.return as IftaReturn) : null;
  const packet = payload.kind === "data_packet" ? (payload as unknown as DataPacket) : null;
  const openFlags = unresolvedFlags(job);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/agent"
          className="text-sm text-slate-500 hover:text-blue-700 flex items-center gap-1 mb-3"
        >
          <ArrowLeft className="h-4 w-4" /> Agent board
        </Link>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {FILING_TYPE_LABELS[job.filing_type]}
              <span className="text-slate-400 font-normal"> · {job.period}</span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {job.truck_id ? `Truck ${truckPlate || ""}` : "Fleet-wide"} · Due{" "}
              {formatDate(job.due_date)}
              {job.confirmation_ref && (
                <>
                  {" "}· Confirmation:{" "}
                  <span className="font-mono text-slate-700">{job.confirmation_ref}</span>
                </>
              )}
            </p>
          </div>
          <Badge className="text-sm px-3 py-1 capitalize">
            {job.status.replace(/_/g, " ")}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Draft summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardList className="h-4 w-4" /> Draft
              </CardTitle>
              <CardDescription>
                {iftaReturn
                  ? "Computed by the IFTA engine from the mileage on file."
                  : packet
                    ? "Assembled data packet — amounts are computed by the filing authority unless shown."
                    : "No draft yet. The agent prepares one as soon as the required data is complete."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {iftaReturn && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                    <div className="bg-slate-50 rounded-lg py-3">
                      <div className="text-lg font-bold">{iftaReturn.totalMiles.toLocaleString()}</div>
                      <div className="text-xs text-slate-500">Total miles</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-3">
                      <div className="text-lg font-bold">{iftaReturn.totalGallons.toLocaleString()}</div>
                      <div className="text-xs text-slate-500">Total gallons</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-3">
                      <div className="text-lg font-bold">{iftaReturn.fleetMPG}</div>
                      <div className="text-xs text-slate-500">Fleet MPG</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-3">
                      <div className="text-lg font-bold">
                        {iftaReturn.netBalance >= 0
                          ? money(iftaReturn.netBalance)
                          : `${money(Math.abs(iftaReturn.netBalance))} refund`}
                      </div>
                      <div className="text-xs text-slate-500">Net balance</div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-slate-500 border-b">
                          <th className="py-2 pr-2">Jurisdiction</th>
                          <th className="py-2 pr-2 text-right">Miles</th>
                          <th className="py-2 pr-2 text-right">Taxable gal</th>
                          <th className="py-2 pr-2 text-right">Purchased gal</th>
                          <th className="py-2 pr-2 text-right">Net gal</th>
                          <th className="py-2 pr-2 text-right">Rate</th>
                          <th className="py-2 text-right">Tax</th>
                        </tr>
                      </thead>
                      <tbody>
                        {iftaReturn.jurisdictions.map((j) => (
                          <tr key={j.jurisdiction} className="border-b border-slate-100">
                            <td className="py-1.5 pr-2 font-medium">{j.jurisdiction}</td>
                            <td className="py-1.5 pr-2 text-right">{j.totalMiles.toLocaleString()}</td>
                            <td className="py-1.5 pr-2 text-right">{j.taxableGallons.toLocaleString()}</td>
                            <td className="py-1.5 pr-2 text-right">{j.purchasedGallons.toLocaleString()}</td>
                            <td className="py-1.5 pr-2 text-right">{j.netTaxableGallons.toLocaleString()}</td>
                            <td className="py-1.5 pr-2 text-right">{j.taxRate.toFixed(4)}</td>
                            <td className="py-1.5 text-right">{money(j.taxDue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {packet && (
                <div className="space-y-5 text-sm">
                  {packet.computed?.fee !== undefined && (
                    <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 flex items-center justify-between">
                      <span className="font-medium text-slate-700">
                        Computed UCR fee ({packet.computed.bracket})
                      </span>
                      <span className="text-lg font-bold text-blue-800">
                        {money(packet.computed.fee)}
                      </span>
                    </div>
                  )}
                  {packet.taxYear && (
                    <p className="text-slate-600">
                      Tax year: <span className="font-medium">{packet.taxYear}</span>
                    </p>
                  )}
                  {packet.company && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">Carrier</h4>
                      <p className="text-slate-600">
                        {String(packet.company.name || "")} · USDOT{" "}
                        {String(packet.company.usdot_number || "—")}
                        <br />
                        {String(packet.company.address || "")}
                        {packet.company.city ? `, ${String(packet.company.city)}` : ""}{" "}
                        {String(packet.company.state || "")} {String(packet.company.zip_code || "")}
                        <br />
                        {String(packet.company.phone || "")} · {String(packet.company.email || "")}
                      </p>
                    </div>
                  )}
                  {packet.trucks && packet.trucks.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">
                        Vehicles ({packet.truckCount ?? packet.trucks.length})
                      </h4>
                      <div className="divide-y divide-slate-100">
                        {packet.trucks.map((t, i) => (
                          <div key={i} className="py-1.5 flex justify-between gap-3">
                            <span className="text-slate-600">{String(t.vehicle || "")}</span>
                            <span className="font-mono text-xs text-slate-500">
                              {String(t.license_plate || "")} · {String(t.vin || "")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {packet.distanceRecords && packet.distanceRecords.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">Distance records</h4>
                      <p className="text-slate-600">
                        {packet.distanceRecords
                          .map((r) => `${r.jurisdiction}: ${Math.round(r.miles).toLocaleString()} mi`)
                          .join(" · ")}
                      </p>
                    </div>
                  )}
                  {packet.notes?.map((n, i) => (
                    <p key={i} className="text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      {n}
                    </p>
                  ))}
                  {packet.checklist && packet.checklist.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">Filing checklist</h4>
                      <ul className="list-disc pl-5 space-y-1 text-slate-600">
                        {packet.checklist.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {!iftaReturn && !packet && (
                <p className="text-sm text-slate-500">
                  Status: {job.status.replace(/_/g, " ")}.
                  {job.status === "data_needed" &&
                    ` The agent has sent ${job.asks_count} data request${job.asks_count === 1 ? "" : "s"} so far.`}
                  {job.status === "escalated" &&
                    " This job needs manual follow-up — see the activity history."}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Flags */}
          {job.flags && job.flags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" /> Flags
                  {openFlags.length > 0 && (
                    <Badge variant="destructive">{openFlags.length} open</Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Things the agent noticed while preparing this draft. Resolving a
                  flag records that a human reviewed it.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {job.flags.map((flag, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${
                      flag.resolved_at
                        ? "border-slate-200 bg-slate-50 text-slate-400"
                        : "border-orange-200 bg-orange-50"
                    }`}
                  >
                    <div className="flex-1 text-sm">
                      <span className="font-medium capitalize">{flag.severity}</span>
                      <span className="mx-1.5">·</span>
                      {flag.message}
                      {flag.resolved_at && (
                        <span className="block text-xs mt-0.5">
                          Resolved {new Date(flag.resolved_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                    {!flag.resolved_at && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading !== null}
                        onClick={() => callAction("resolve_flag", { flagIndex: i })}
                      >
                        {actionLoading === "resolve_flag" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Resolve"
                        )}
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions + history */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Send className="h-4 w-4" /> Reviewer actions
              </CardTitle>
              <CardDescription>
                You approve every filing. Nothing is filed without your
                approval. After approval it is submitted in the portal and the
                confirmation is recorded here.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {job.status === "awaiting_approval" && (
                <Button
                  className="w-full"
                  disabled={actionLoading !== null}
                  onClick={() => callAction("approve")}
                >
                  {actionLoading === "approve" ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Approve filing
                </Button>
              )}

              {job.status === "approved" && (
                <>
                  <p className="text-sm text-slate-500">
                    Approved. Submit this filing in the government portal, then
                    record it here — with the confirmation reference if you have it.
                  </p>
                  <Input
                    placeholder="Confirmation reference (optional)"
                    value={confirmationRef}
                    onChange={(e) => setConfirmationRef(e.target.value)}
                  />
                  <Button
                    className="w-full"
                    disabled={actionLoading !== null}
                    onClick={() => callAction("submit", { confirmationRef })}
                  >
                    {actionLoading === "submit" ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Mark submitted
                  </Button>
                </>
              )}

              {job.status === "submitted" && (
                <>
                  <p className="text-sm text-slate-500">
                    Submitted. Add the confirmation reference to close this job out.
                  </p>
                  <Input
                    placeholder="Confirmation reference"
                    value={confirmationRef}
                    onChange={(e) => setConfirmationRef(e.target.value)}
                  />
                  <Button
                    className="w-full"
                    disabled={actionLoading !== null || !confirmationRef.trim()}
                    onClick={() => callAction("confirm", { confirmationRef })}
                  >
                    {actionLoading === "confirm" ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                    )}
                    Record confirmation
                  </Button>
                </>
              )}

              {job.status === "confirmed" && (
                <p className="text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Filed and confirmed
                  {job.confirmation_ref && (
                    <>
                      {" "}— <span className="font-mono">{job.confirmation_ref}</span>
                    </>
                  )}
                  .
                </p>
              )}

              {!["awaiting_approval", "approved", "submitted", "confirmed"].includes(job.status) && (
                <p className="text-sm text-slate-500">
                  No reviewer action is available while the job is{" "}
                  {job.status.replace(/_/g, " ")}. The agent works it daily at 07:00 UTC.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4" /> History
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {events.length === 0 ? (
                <p className="text-sm text-slate-500">No events recorded yet.</p>
              ) : (
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event.id} className="text-sm">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {event.event_type}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          {new Date(event.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 leading-snug">{event.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
