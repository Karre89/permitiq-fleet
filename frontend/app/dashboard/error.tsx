"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Catches render errors in any dashboard page so one broken page shows a
// recoverable panel inside the dashboard shell instead of taking down the
// whole app with Next's blank "Application error" screen.
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard page crashed:", error);
  }, [error]);

  return (
    <Card className="max-w-xl mx-auto mt-8 border-red-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-5 w-5" />
          This page hit an error
        </CardTitle>
        <CardDescription>
          The rest of your dashboard is fine. Try again, or go back to the overview.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 rounded p-2 break-words">
          {error.message || "Unknown error"}
          {error.digest ? ` (ref ${error.digest})` : ""}
        </p>
        <div className="flex gap-2">
          <Button onClick={reset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
          <Link href="/dashboard">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
