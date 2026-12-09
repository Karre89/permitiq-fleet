"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { IftaMileage } from "@/lib/supabase";
import { calculateIftaReturn, type IftaReturn } from "@/lib/ifta";
import { generateIftaPDF } from "@/lib/ifta-pdf";
import { IFTA_JURISDICTIONS } from "@/lib/ifta-rates";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Calculator,
  Download,
  FileText,
  TrendingUp,
  TrendingDown,
  Fuel,
  MapPin,
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  Plug,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { fileForMePrice, usd } from "@/lib/plans";

export default function IftaCalculatorPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

  const [quarter, setQuarter] = useState<number>(currentQuarter);
  const [year, setYear] = useState<number>(currentYear);
  const [loading, setLoading] = useState(false);
  const [mileageData, setMileageData] = useState<IftaMileage[]>([]);
  const [companyInfo, setCompanyInfo] = useState<{
    name: string;
    usdot?: string;
  }>({ name: "" });

  // Manual entry rows for jurisdictions without imported data
  const [manualRows, setManualRows] = useState<
    Array<{ jurisdiction: string; miles: string; fuel: string }>
  >([]);

  // Samsara sync state
  const [samsaraConnected, setSamsaraConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Load data when quarter/year changes
  useEffect(() => {
    if (!user?.company_id) return;
    const companyId = user.company_id;

    const fetchData = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("ifta_mileage")
          .select("*")
          .eq("company_id", companyId)
          .eq("quarter", quarter)
          .eq("year", year);

        if (error) throw error;
        setMileageData(data || []);
      } catch {
        // Table may not exist yet — that's fine, user can enter data manually
        setMileageData([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchCompany = async () => {
      const { data } = await supabase
        .from("companies")
        .select("name, usdot_number")
        .eq("id", companyId)
        .single();
      if (data) {
        setCompanyInfo({ name: data.name, usdot: data.usdot_number });
      }
    };

    const checkSamsara = async () => {
      try {
        const { data } = await supabase
          .from("integrations")
          .select("is_active")
          .eq("company_id", companyId)
          .eq("provider", "samsara")
          .eq("is_active", true)
          .single();
        setSamsaraConnected(!!data);
      } catch {
        setSamsaraConnected(false);
      }
    };

    fetchData();
    fetchCompany();
    checkSamsara();
  }, [user?.company_id, quarter, year]);

  // Combine DB data + manual rows into calculation input
  const calculationInput = useMemo(() => {
    const fromDb = mileageData.map((m) => ({
      jurisdiction: m.jurisdiction,
      miles: Number(m.miles),
      fuel_gallons: Number(m.fuel_gallons),
    }));

    const fromManual = manualRows
      .filter((r) => r.jurisdiction && (parseFloat(r.miles) > 0 || parseFloat(r.fuel) > 0))
      .map((r) => ({
        jurisdiction: r.jurisdiction,
        miles: parseFloat(r.miles) || 0,
        fuel_gallons: parseFloat(r.fuel) || 0,
      }));

    // Merge: if same jurisdiction exists in both, add them
    const merged = new Map<string, { miles: number; fuel_gallons: number }>();
    for (const row of [...fromDb, ...fromManual]) {
      const existing = merged.get(row.jurisdiction);
      if (existing) {
        existing.miles += row.miles;
        existing.fuel_gallons += row.fuel_gallons;
      } else {
        merged.set(row.jurisdiction, { miles: row.miles, fuel_gallons: row.fuel_gallons });
      }
    }

    return Array.from(merged.entries()).map(([jurisdiction, data]) => ({
      jurisdiction,
      ...data,
    }));
  }, [mileageData, manualRows]);

  // Calculate the return
  const iftaReturn: IftaReturn | null = useMemo(() => {
    if (calculationInput.length === 0) return null;
    return calculateIftaReturn(calculationInput, quarter, year);
  }, [calculationInput, quarter, year]);

  // Add manual row
  const addManualRow = () => {
    setManualRows((prev) => [...prev, { jurisdiction: "", miles: "", fuel: "" }]);
  };

  const updateManualRow = (
    index: number,
    field: "jurisdiction" | "miles" | "fuel",
    value: string,
  ) => {
    setManualRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const removeManualRow = (index: number) => {
    setManualRows((prev) => prev.filter((_, i) => i !== index));
  };

  // Download PDF
  const handleDownloadPDF = () => {
    if (!iftaReturn) return;
    try {
      const doc = generateIftaPDF(iftaReturn, {
        name: companyInfo.name,
        usdot: companyInfo.usdot,
      });
      doc.save(`IFTA-Return-Q${quarter}-${year}.pdf`);
      toast({ title: "PDF downloaded", description: `IFTA-Return-Q${quarter}-${year}.pdf` });
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "PDF generation failed",
        description: err instanceof Error ? err.message : "Unknown error",
      });
    }
  };

  // File For Me — redirect to Stripe
  const handleFileForMe = async () => {
    if (!iftaReturn) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/stripe/file-for-me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          filing_type: "ifta",
          expiration_date: getQuarterEndDate(quarter, year),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Failed to create checkout session");
      }
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Checkout failed",
        description: err instanceof Error ? err.message : "Unknown error",
      });
    }
  };

  // Sync from Samsara
  const handleSamsaraSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/integrations/samsara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync-ifta", quarter, year }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Sync failed");
      }

      toast({
        title: "Samsara data synced!",
        description: `${data.jurisdictions} jurisdictions from ${data.vehicles} vehicles.`,
      });

      // Reload mileage data
      const { data: refreshed } = await supabase
        .from("ifta_mileage")
        .select("*")
        .eq("company_id", user!.company_id)
        .eq("quarter", quarter)
        .eq("year", year);
      setMileageData(refreshed || []);
    } catch (err: unknown) {
      toast({
        variant: "destructive",
        title: "Samsara sync failed",
        description: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setSyncing(false);
    }
  };

  // Jurisdictions already in use (DB + manual)
  const usedJurisdictions = new Set([
    ...mileageData.map((m) => m.jurisdiction),
    ...manualRows.map((r) => r.jurisdiction).filter(Boolean),
  ]);

  const availableJurisdictions = IFTA_JURISDICTIONS.filter(
    (j) => !usedJurisdictions.has(j.code),
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">IFTA Calculator</h1>
          <p className="text-muted-foreground mt-1">
            Calculate your quarterly IFTA fuel tax return
          </p>
        </div>
      </div>

      {/* Quarter/Year Selector */}
      <Card className="shadow-md border-blue-200 bg-blue-50/30">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-40">
              <Label className="text-sm font-medium mb-2 block">Quarter</Label>
              <Select
                value={quarter.toString()}
                onValueChange={(v) => setQuarter(parseInt(v))}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Q1 (Jan-Mar)</SelectItem>
                  <SelectItem value="2">Q2 (Apr-Jun)</SelectItem>
                  <SelectItem value="3">Q3 (Jul-Sep)</SelectItem>
                  <SelectItem value="4">Q4 (Oct-Dec)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <Label className="text-sm font-medium mb-2 block">Year</Label>
              <Input
                type="number"
                min={2020}
                max={2030}
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || currentYear)}
                className="bg-white"
              />
            </div>
            <div className="flex-1 text-sm text-slate-600">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading data...
                </span>
              ) : mileageData.length > 0 ? (
                <span>
                  {mileageData.length} jurisdiction{mileageData.length !== 1 ? "s" : ""}{" "}
                  loaded from CSV import
                </span>
              ) : (
                <span>No imported data for this period. Add jurisdictions manually below.</span>
              )}
            </div>
            {/* Samsara Sync Button */}
            {samsaraConnected ? (
              <Button
                onClick={handleSamsaraSync}
                disabled={syncing}
                variant="outline"
                size="sm"
                className="border-orange-300 text-orange-700 hover:bg-orange-50 whitespace-nowrap"
              >
                {syncing ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-1" /> Syncing...</>
                ) : (
                  <><Plug className="h-4 w-4 mr-1" /> Sync Samsara</>
                )}
              </Button>
            ) : (
              <Button
                onClick={() => router.push("/dashboard/settings/integrations")}
                variant="outline"
                size="sm"
                className="whitespace-nowrap"
              >
                <Plug className="h-4 w-4 mr-1" /> Connect ELD
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {iftaReturn && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Miles</p>
                  <p className="text-2xl font-bold">
                    {iftaReturn.totalMiles.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Fuel className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fleet MPG</p>
                  <p className="text-2xl font-bold">{iftaReturn.fleetMPG.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tax Owed</p>
                  <p className="text-2xl font-bold text-red-600">
                    ${iftaReturn.totalTaxDue.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card
            className={`shadow-md border-2 ${
              iftaReturn.netBalance >= 0
                ? "border-red-300 bg-red-50/30"
                : "border-green-300 bg-green-50/30"
            }`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    iftaReturn.netBalance >= 0 ? "bg-red-100" : "bg-green-100"
                  }`}
                >
                  {iftaReturn.netBalance >= 0 ? (
                    <TrendingUp className="h-5 w-5 text-red-600" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-green-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Net Balance</p>
                  <p
                    className={`text-2xl font-bold ${
                      iftaReturn.netBalance >= 0 ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {iftaReturn.netBalance >= 0 ? "" : "-"}$
                    {Math.abs(iftaReturn.netBalance).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Manual Entry */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>Add Jurisdiction Data</CardTitle>
                <CardDescription>
                  Manually enter miles and fuel for jurisdictions not in your CSV import
                </CardDescription>
              </div>
            </div>
            <Button onClick={addManualRow} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" /> Add Row
            </Button>
          </div>
        </CardHeader>
        {manualRows.length > 0 && (
          <CardContent className="pt-4">
            <div className="space-y-3">
              {manualRows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <Select
                    value={row.jurisdiction}
                    onValueChange={(v) => updateManualRow(idx, "jurisdiction", v)}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableJurisdictions.map((j) => (
                        <SelectItem key={j.code} value={j.code}>
                          {j.code} — {j.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1.5">
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">
                      Miles
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.miles}
                      onChange={(e) => updateManualRow(idx, "miles", e.target.value)}
                      className="w-32"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">
                      Fuel (gal)
                    </Label>
                    <Input
                      type="number"
                      step="0.001"
                      min="0"
                      value={row.fuel}
                      onChange={(e) => updateManualRow(idx, "fuel", e.target.value)}
                      className="w-32"
                      placeholder="0.000"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeManualRow(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Jurisdiction Breakdown Table */}
      {iftaReturn && iftaReturn.jurisdictions.length > 0 && (
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                  <Calculator className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle>Jurisdiction Breakdown</CardTitle>
                  <CardDescription>
                    Q{quarter} {year} — {iftaReturn.jurisdictions.length} jurisdictions
                  </CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleDownloadPDF} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" /> Download PDF
                </Button>
                <Button onClick={handleFileForMe} size="sm" className="shadow-lg">
                  <FileText className="h-4 w-4 mr-1" /> File For Me ({usd(fileForMePrice)})
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead className="text-right">Taxable Miles</TableHead>
                    <TableHead className="text-right">Taxable Gal.</TableHead>
                    <TableHead className="text-right">Purchased Gal.</TableHead>
                    <TableHead className="text-right">Net Gal.</TableHead>
                    <TableHead className="text-right">Tax Rate</TableHead>
                    <TableHead className="text-right">Tax Due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {iftaReturn.jurisdictions.map((j) => (
                    <TableRow key={j.jurisdiction}>
                      <TableCell className="font-medium">
                        <span className="font-mono text-sm mr-2">{j.jurisdiction}</span>
                        <span className="text-muted-foreground text-sm">
                          {j.jurisdictionName}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {j.taxableMiles.toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {j.taxableGallons.toLocaleString("en-US", {
                          maximumFractionDigits: 3,
                        })}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {j.purchasedGallons.toLocaleString("en-US", {
                          maximumFractionDigits: 3,
                        })}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono ${
                          j.netTaxableGallons < 0 ? "text-green-600" : ""
                        }`}
                      >
                        {j.netTaxableGallons.toLocaleString("en-US", {
                          maximumFractionDigits: 3,
                        })}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ${j.taxRate.toFixed(4)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono font-semibold ${
                          j.taxDue < 0
                            ? "text-green-600"
                            : j.taxDue > 0
                              ? "text-red-600"
                              : ""
                        }`}
                      >
                        {j.taxDue < 0 ? "-" : ""}$
                        {Math.abs(j.taxDue).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Totals row */}
                  <TableRow className="bg-slate-50 font-bold border-t-2">
                    <TableCell>TOTALS</TableCell>
                    <TableCell className="text-right font-mono">
                      {iftaReturn.totalMiles.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right font-mono">—</TableCell>
                    <TableCell className="text-right font-mono">
                      {iftaReturn.totalGallons.toLocaleString("en-US", {
                        maximumFractionDigits: 3,
                      })}
                    </TableCell>
                    <TableCell className="text-right font-mono">—</TableCell>
                    <TableCell className="text-right font-mono">—</TableCell>
                    <TableCell
                      className={`text-right font-mono text-lg ${
                        iftaReturn.netBalance >= 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {iftaReturn.netBalance >= 0 ? "" : "-"}$
                      {Math.abs(iftaReturn.netBalance).toFixed(2)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!iftaReturn && !loading && (
        <Card className="p-12 text-center shadow-lg">
          <Calculator className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Data for This Period</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Import ELD data via CSV or add jurisdictions manually above to calculate your
            IFTA return.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => router.push("/dashboard/csv-import")}>
              <FileText className="h-4 w-4 mr-2" /> Import CSV
            </Button>
            <Button onClick={addManualRow}>
              <Plus className="h-4 w-4 mr-2" /> Add Manually
            </Button>
          </div>
        </Card>
      )}

      {/* Disclaimer */}
      <Card className="p-4 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <div className="p-1.5 rounded-md bg-amber-200 flex-shrink-0 mt-0.5">
            <svg
              className="h-4 w-4 text-amber-700"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-amber-900 mb-1">
              Calculation Disclaimer
            </p>
            <p className="text-sm text-amber-800">
              Tax rates are sourced from the official IFTA Tax Rate Matrix. Oregon uses a
              weight-mile tax (shown as $0.0000). Canadian rates are IFTA-converted to
              USD/gallon. Always verify with your base jurisdiction before filing. This tool
              does not constitute tax advice.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function getQuarterEndDate(quarter: number, year: number): string {
  const endDates: Record<number, string> = {
    1: `${year}-04-30`,
    2: `${year}-07-31`,
    3: `${year}-10-31`,
    4: `${year + 1}-01-31`,
  };
  return endDates[quarter] || `${year}-12-31`;
}
