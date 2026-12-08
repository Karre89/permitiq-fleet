"use client";

import { useEffect } from "react";

// Last-resort boundary for errors in the root layout itself (for example the
// auth provider). Must render its own <html> and <body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App crashed:", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "48px 24px", color: "#0f172a" }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <h1 style={{ fontSize: 22, marginBottom: 8 }}>Something went wrong</h1>
          <p style={{ color: "#475569", marginBottom: 16 }}>
            PermitIQ Fleet hit an unexpected error. Your data is safe.
          </p>
          <p style={{ fontFamily: "monospace", fontSize: 12, color: "#64748b", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: 8, wordBreak: "break-word" }}>
            {error.message || "Unknown error"}
            {error.digest ? ` (ref ${error.digest})` : ""}
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button onClick={reset} style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer" }}>
              Try again
            </button>
            <a href="/dashboard" style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", color: "#0f172a", textDecoration: "none" }}>
              Go to dashboard
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
