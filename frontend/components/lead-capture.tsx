"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Mail } from "lucide-react";

/**
 * Checklist lead-magnet capture (T9).
 *
 * Posts to /api/leads, which stores the lead and emails the First-90-Days
 * Checklist PDF. Two presentations:
 * - ChecklistCaptureBox: the full box (heading + explanation + form).
 * - ChecklistCaptureInline: a compact one-line version for post footers.
 */

type Status = "idle" | "submitting" | "done" | "error";

function useLeadCapture(source: string) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "submitting" || status === "done") return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      if (!res.ok) throw new Error("capture failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return { email, setEmail, status, submit };
}

export function ChecklistCaptureBox({ source }: { source: string }) {
  const { email, setEmail, status, submit } = useLeadCapture(source);

  return (
    <div className="bg-violet-50 border border-violet-200 rounded-xl p-6">
      <div className="flex items-center gap-2 mb-2">
        <Mail className="w-5 h-5 text-violet-600" />
        <h3 className="text-base font-bold text-slate-900">
          The New Carrier&apos;s First 90 Days — free checklist
        </h3>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed mb-4">
        Every deadline between your grant letter and your first full quarter:
        BOC-3, UCR, IFTA, IRP, 2290, drug program, DQ files — in order, with
        the dates nobody tells you about. (Your first 2290 probably isn&apos;t
        due in August.)
      </p>
      {status === "done" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-green-700">
          <CheckCircle2 className="w-4 h-4" />
          Check your inbox — your checklist is on its way.
        </p>
      ) : (
        <form
          onSubmit={submit}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="flex-1 h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <Button
            type="submit"
            disabled={status === "submitting"}
            className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-10 px-5 font-medium"
          >
            {status === "submitting" ? "Sending…" : "Send me the checklist"}
          </Button>
        </form>
      )}
      {status === "error" && (
        <p className="text-xs text-red-600 mt-2">
          Something went wrong — please try again, or email
          support@permitiqfleet.com and we&apos;ll send it directly.
        </p>
      )}
      <p className="text-xs text-slate-400 mt-3">
        One email with the checklist, then a short series on your first
        filing deadlines. No spam, unsubscribe anytime.
      </p>
    </div>
  );
}

export function ChecklistCaptureInline({ source }: { source: string }) {
  const { email, setEmail, status, submit } = useLeadCapture(source);

  return (
    <div className="border border-slate-200 rounded-xl p-5 bg-white">
      <p className="text-sm font-semibold text-slate-900 mb-1">
        New carrier? Get the First-90-Days Checklist — free.
      </p>
      <p className="text-xs text-slate-500 mb-3">
        Every deadline from your grant letter to your first full quarter, in
        order. One email with the checklist, then a short series on your
        first filing deadlines. No spam, unsubscribe anytime.
      </p>
      {status === "done" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-green-700">
          <CheckCircle2 className="w-4 h-4" />
          Check your inbox — your checklist is on its way.
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="flex-1 h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <Button
            type="submit"
            disabled={status === "submitting"}
            className="bg-violet-600 hover:bg-violet-700 text-white text-sm h-9 px-4 font-medium"
          >
            {status === "submitting" ? "Sending…" : "Send me the checklist"}
          </Button>
        </form>
      )}
      {status === "error" && (
        <p className="text-xs text-red-600 mt-2">
          Something went wrong — please try again.
        </p>
      )}
    </div>
  );
}
