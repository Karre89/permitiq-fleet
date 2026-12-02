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
    <div className="bg-night-panel border border-night-line rounded-md p-6">
      <div className="flex items-center gap-2 mb-2">
        <Mail className="w-5 h-5 text-brand" />
        <h3 className="font-display text-base font-bold text-night-ink">
          The New Carrier&apos;s First 90 Days — free checklist
        </h3>
      </div>
      <p className="text-sm text-night-mute leading-relaxed mb-4">
        Every deadline between your grant letter and your first full quarter:
        BOC-3, UCR, IFTA, IRP, 2290, drug program, DQ files — in order, with
        the dates nobody tells you about. (Your first 2290 probably isn&apos;t
        due in August.)
      </p>
      {status === "done" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-night-ink">
          <CheckCircle2 className="w-4 h-4 text-brand" />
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
            className="flex-1 h-10 rounded-md border border-night-line bg-night-base px-3 text-sm text-night-ink placeholder:text-night-mute/60 focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <Button
            type="submit"
            disabled={status === "submitting"}
            className="bg-brand hover:bg-brand-hover text-night-base font-semibold rounded-md shadow-none text-sm h-10 px-5 font-medium"
          >
            {status === "submitting" ? "Sending…" : "Send me the checklist"}
          </Button>
        </form>
      )}
      {status === "error" && (
        <p className="text-xs text-red-400 mt-2">
          Something went wrong — please try again, or email
          support@permitiqfleet.com and we&apos;ll send it directly.
        </p>
      )}
      <p className="text-xs text-night-mute mt-3">
        One email with the checklist, then a short series on your first
        filing deadlines. No spam, unsubscribe anytime.
      </p>
    </div>
  );
}

export function ChecklistCaptureInline({ source }: { source: string }) {
  const { email, setEmail, status, submit } = useLeadCapture(source);

  return (
    <div className="border border-night-line rounded-md p-5 bg-night-panel">
      <p className="font-display text-sm font-bold text-night-ink mb-1">
        New carrier? Get the First-90-Days Checklist — free.
      </p>
      <p className="text-xs text-night-mute mb-3">
        Every deadline from your grant letter to your first full quarter, in
        order. One email with the checklist, then a short series on your
        first filing deadlines. No spam, unsubscribe anytime.
      </p>
      {status === "done" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-night-ink">
          <CheckCircle2 className="w-4 h-4 text-brand" />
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
            className="flex-1 h-9 rounded-md border border-night-line bg-night-base px-3 text-sm text-night-ink placeholder:text-night-mute/60 focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <Button
            type="submit"
            disabled={status === "submitting"}
            className="bg-brand hover:bg-brand-hover text-night-base font-semibold rounded-md shadow-none text-sm h-9 px-4 font-medium"
          >
            {status === "submitting" ? "Sending…" : "Send me the checklist"}
          </Button>
        </form>
      )}
      {status === "error" && (
        <p className="text-xs text-red-400 mt-2">
          Something went wrong — please try again.
        </p>
      )}
    </div>
  );
}
