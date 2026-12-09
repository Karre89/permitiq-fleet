"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Truck, Loader2, Send, X, Save, Eye, EyeOff, Mail, AlertTriangle } from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Status = "draft" | "sent" | "rejected" | "failed";

type Row = {
  id: string;
  kind: "agent" | "marketing" | "outreach";
  to_email: string;
  subject: string;
  html: string;
  text_body: string;
  status: Status;
  created_by: string;
  created_at: string;
  edited: boolean;
  reviewed_at: string | null;
  review_note: string | null;
  sent_at: string | null;
  error: string | null;
  company: { name: string; usdot_number: string | null } | null;
};

type ListResponse = {
  status: Status;
  counts: Record<Status, number>;
  emailEnabled: boolean;
  emailMode: string;
  rows: Row[];
};

const TABS: { key: Status; label: string }[] = [
  { key: "draft", label: "Waiting for you" },
  { key: "sent", label: "Sent" },
  { key: "rejected", label: "Not sent" },
  { key: "failed", label: "Failed" },
];

const KIND_LABEL: Record<Row["kind"], string> = {
  agent: "Agent",
  marketing: "Marketing",
  outreach: "Personal outreach",
};

async function authHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {};
}

function when(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function OutboxPage() {
  return (
    <ProtectedRoute>
      <Outbox />
    </ProtectedRoute>
  );
}

function Outbox() {
  const { toast } = useToast();
  const [access, setAccess] = useState<"checking" | "staff" | "denied">("checking");
  const [tab, setTab] = useState<Status>("draft");
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/staff/me", { headers: await authHeaders() });
      setAccess(res.ok ? "staff" : "denied");
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/staff/outbox?status=${tab}`, { headers: await authHeaders() });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not load the outbox");
      setData(await res.json());
    } catch (err: any) {
      toast({ variant: "destructive", title: "Outbox", description: err.message });
    } finally {
      setLoading(false);
    }
  }, [tab, toast]);

  useEffect(() => {
    if (access === "staff") load();
  }, [access, load]);

  if (access === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }

  if (access === "denied") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-slate-600">
        <p className="text-lg font-semibold text-slate-900">Page not found</p>
        <Link href="/dashboard" className="text-brand-deep hover:underline">
          Go to your dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-night-base border-b border-night-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="p-1.5 bg-brand rounded-md">
              <Truck className="h-4 w-4 text-night-base" />
            </div>
            <span className="text-lg font-bold text-night-ink tracking-tight font-display">
              Permit<span className="text-brand">IQ</span>
            </span>
            <span className="ml-2 text-xs uppercase tracking-wider text-night-mute">Staff · Outbox</span>
          </Link>
          <Link href="/dashboard" className="text-sm text-night-mute hover:text-night-ink">
            Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-slate-900">Outbox</h1>
        <p className="text-sm text-slate-600 mt-1">
          Every automated email to a customer waits here until you approve it. Nothing is sent
          without your click.
        </p>

        {data && !data.emailEnabled && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            Email is not connected yet (RESEND_API_KEY is missing in Vercel). You can review and
            edit drafts, but sending will fail until it is added.
          </div>
        )}
        {data && data.emailMode !== "approve" && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-700">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            EMAIL_MODE is &quot;{data.emailMode}&quot;, so new automated email is not being queued here.
            Set EMAIL_MODE=approve in Vercel to review every email.
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "px-3 py-2 text-sm font-medium border-b-2 -mb-px",
                tab === t.key
                  ? "border-brand text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800",
              )}
            >
              {t.label}
              {data?.counts && (
                <span
                  className={cn(
                    "ml-2 rounded-full px-2 py-0.5 text-xs",
                    t.key === "draft" && data.counts.draft > 0
                      ? "bg-brand text-night-base"
                      : "bg-slate-200 text-slate-700",
                  )}
                >
                  {data.counts[t.key] ?? 0}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-brand" />
            </div>
          ) : !data || data.rows.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-300 bg-white py-12 text-center text-slate-500">
              <Mail className="mx-auto h-6 w-6 mb-2" />
              {tab === "draft" ? "Nothing waiting. You're all caught up." : "Nothing here yet."}
            </div>
          ) : (
            data.rows.map((row) => <EmailCard key={row.id} row={row} onChanged={load} />)
          )}
        </div>
      </main>
    </div>
  );
}

function EmailCard({ row, onChanged }: { row: Row; onChanged: () => void }) {
  const { toast } = useToast();
  const [subject, setSubject] = useState(row.subject);
  const [text, setText] = useState(row.text_body);
  const [showOriginal, setShowOriginal] = useState(false);
  const [busy, setBusy] = useState<null | "save" | "send" | "reject">(null);
  const isDraft = row.status === "draft";
  const dirty = subject !== row.subject || text !== row.text_body;

  const act = async (action: "save" | "send" | "reject") => {
    if (action === "send" && !window.confirm(`Send this email to ${row.to_email}?`)) return;
    let note: string | undefined;
    if (action === "reject") {
      const answer = window.prompt("Reason for not sending (optional):", "");
      if (answer === null) return;
      note = answer;
    }
    setBusy(action);
    try {
      const res = await fetch(`/api/staff/outbox/${row.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ action, subject, text, note }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Action failed");
      toast({
        title: action === "send" ? "Sent" : action === "reject" ? "Not sent" : "Saved",
        description:
          action === "send"
            ? `Email sent to ${row.to_email}.`
            : action === "reject"
              ? "The email was not sent."
              : "Your changes were saved.",
      });
      onChanged();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Outbox", description: err.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
        <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{KIND_LABEL[row.kind]}</span>
        {row.company && (
          <span>
            {row.company.name}
            {row.company.usdot_number ? ` · USDOT ${row.company.usdot_number}` : ""}
          </span>
        )}
        <span>Drafted {when(row.created_at)} by {row.created_by}</span>
        {row.edited && <span className="text-brand-deep">Edited</span>}
        {row.sent_at && <span className="text-green-700">Sent {when(row.sent_at)}</span>}
        {row.status === "rejected" && (
          <span className="text-slate-700">
            Not sent {when(row.reviewed_at)}
            {row.review_note ? `: ${row.review_note}` : ""}
          </span>
        )}
        {row.status === "failed" && <span className="text-red-700">Failed: {row.error}</span>}
      </div>

      <div className="mt-3 text-sm">
        <span className="text-slate-500">To:</span>{" "}
        <span className="font-medium text-slate-900">{row.to_email}</span>
      </div>

      {isDraft ? (
        <div className="mt-3 space-y-3">
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" />
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={Math.min(18, Math.max(8, text.split("\n").length + 1))}
            className="font-mono text-sm"
            aria-label="Email text"
          />
          <p className="text-xs text-slate-500">
            Editing the text replaces the formatted version with your text as plain paragraphs.
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <p className="font-semibold text-slate-900">{row.subject}</p>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-slate-700">{row.text_body}</pre>
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowOriginal((v) => !v)}
        className="mt-3 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
      >
        {showOriginal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        {showOriginal ? "Hide" : "Show"} how it looks in the inbox
      </button>
      {showOriginal && (
        <iframe
          title="Email preview"
          sandbox=""
          srcDoc={row.html}
          className="mt-2 h-96 w-full rounded border border-slate-200 bg-white"
        />
      )}

      {isDraft && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => act("send")} disabled={busy !== null}>
            {busy === "send" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {dirty ? "Save & send" : "Approve & send"}
          </Button>
          {dirty && (
            <Button variant="outline" onClick={() => act("save")} disabled={busy !== null}>
              {busy === "save" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save changes
            </Button>
          )}
          <Button variant="ghost" onClick={() => act("reject")} disabled={busy !== null} className="text-slate-600">
            {busy === "reject" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <X className="mr-2 h-4 w-4" />}
            Don&apos;t send
          </Button>
        </div>
      )}
    </div>
  );
}
