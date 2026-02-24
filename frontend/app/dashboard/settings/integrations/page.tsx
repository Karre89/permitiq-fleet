"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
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
  ArrowLeft,
  Check,
  Loader2,
  Plug,
  Unplug,
  Truck,
  ExternalLink,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface ConnectionStatus {
  connected: boolean;
  lastSynced?: string;
  metadata?: {
    vehicleCount?: number;
    vehicles?: Array<{ name: string; vin?: string }>;
  };
  connectedAt?: string;
}

export default function IntegrationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [samsaraToken, setSamsaraToken] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  // Check current connection status
  useEffect(() => {
    if (!user?.company_id) return;

    const checkStatus = async () => {
      try {
        const { data } = await supabase
          .from("integrations")
          .select("id, is_active, last_synced_at, metadata, created_at")
          .eq("company_id", user.company_id)
          .eq("provider", "samsara")
          .single();

        if (data && data.is_active) {
          setStatus({
            connected: true,
            lastSynced: data.last_synced_at,
            metadata: data.metadata as ConnectionStatus["metadata"],
            connectedAt: data.created_at,
          });
        } else {
          setStatus({ connected: false });
        }
      } catch {
        setStatus({ connected: false });
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
  }, [user?.company_id]);

  const handleConnect = async () => {
    if (!samsaraToken.trim()) {
      toast({ variant: "destructive", title: "API token required" });
      return;
    }

    setConnecting(true);
    try {
      const res = await fetch("/api/integrations/samsara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "connect", apiToken: samsaraToken.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Connection failed");
      }

      setStatus({
        connected: true,
        metadata: {
          vehicleCount: data.vehicleCount,
          vehicles: data.vehicles,
        },
        connectedAt: new Date().toISOString(),
      });
      setSamsaraToken("");

      toast({
        title: "Samsara connected!",
        description: `Found ${data.vehicleCount} vehicle${data.vehicleCount !== 1 ? "s" : ""} in your fleet.`,
      });
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Connection failed",
        description: err instanceof Error ? err.message : "Could not connect to Samsara",
      });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await fetch("/api/integrations/samsara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disconnect" }),
      });

      setStatus({ connected: false });
      toast({ title: "Samsara disconnected" });
    } catch {
      toast({ variant: "destructive", title: "Failed to disconnect" });
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground mt-1">
            Connect your ELD provider to auto-sync fleet data
          </p>
        </div>
      </div>

      {/* Samsara Card */}
      <Card className="shadow-lg border-2 border-blue-100">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-md">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Samsara
                  {status?.connected && (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      <Check className="h-3 w-3 mr-1" /> Connected
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Auto-sync IFTA mileage, vehicle data, and GPS history
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : status?.connected ? (
            // Connected State
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 text-green-700 mb-1">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="text-sm font-medium">Status</span>
                  </div>
                  <p className="text-lg font-bold text-green-800">Active</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 text-blue-700 mb-1">
                    <Truck className="h-4 w-4" />
                    <span className="text-sm font-medium">Vehicles</span>
                  </div>
                  <p className="text-lg font-bold text-blue-800">
                    {status.metadata?.vehicleCount || 0}
                  </p>
                </div>
              </div>

              {status.lastSynced && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Last synced: {new Date(status.lastSynced).toLocaleString()}
                </div>
              )}

              {/* Vehicle list */}
              {status.metadata?.vehicles && status.metadata.vehicles.length > 0 && (
                <div className="border rounded-lg p-3">
                  <p className="text-sm font-medium text-slate-700 mb-2">Synced Vehicles</p>
                  <div className="space-y-1.5">
                    {status.metadata.vehicles.slice(0, 5).map((v, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="font-medium">{v.name}</span>
                        {v.vin && (
                          <span className="text-xs text-slate-400 font-mono">{v.vin}</span>
                        )}
                      </div>
                    ))}
                    {status.metadata.vehicles.length > 5 && (
                      <p className="text-xs text-slate-400">
                        +{status.metadata.vehicles.length - 5} more
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => router.push("/dashboard/calculators/ifta")}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  Go to IFTA Calculator
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  {disconnecting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  ) : (
                    <Unplug className="h-4 w-4 mr-1" />
                  )}
                  Disconnect
                </Button>
              </div>
            </div>
          ) : (
            // Disconnected State — Show connect form
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>How to get your API token:</strong> Log into your{" "}
                  <a
                    href="https://cloud.samsara.com/settings/api-tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-medium inline-flex items-center gap-1"
                  >
                    Samsara Dashboard <ExternalLink className="h-3 w-3" />
                  </a>{" "}
                  &rarr; Settings &rarr; API Tokens &rarr; Create a token with &quot;Read Vehicles&quot; and &quot;Read IFTA&quot; permissions.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="samsara-token">Samsara API Token</Label>
                <Input
                  id="samsara-token"
                  type="password"
                  placeholder="samsara_api_..."
                  value={samsaraToken}
                  onChange={(e) => setSamsaraToken(e.target.value)}
                  disabled={connecting}
                  className="font-mono text-sm"
                />
              </div>

              <Button
                onClick={handleConnect}
                disabled={connecting || !samsaraToken.trim()}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg"
              >
                {connecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Plug className="mr-2 h-4 w-4" />
                    Connect Samsara
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coming Soon — Motive + Geotab */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="shadow-md opacity-60">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
                <Truck className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  Motive
                  <Badge variant="outline" className="text-xs">Coming Soon</Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Formerly KeepTruckin
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="shadow-md opacity-60">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-sky-500 rounded-xl">
                <Truck className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  Geotab
                  <Badge variant="outline" className="text-xs">Coming Soon</Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  MyGeotab integration
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
