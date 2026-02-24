"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Download,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CSVRow {
  date: string;
  vin: string;
  state: string;
  miles: string;
  fuel: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ParsedData {
  valid: CSVRow[];
  errors: ValidationError[];
}

// ELD provider column mappings — maps provider-specific headers to our standard format
const ELD_PROVIDERS: Record<string, { label: string; columns: Record<string, string> }> = {
  samsara: {
    label: "Samsara",
    columns: {
      date: "date",
      vehicle_name: "vin",
      vehicle_vin: "vin",
      state: "state",
      jurisdiction: "state",
      odometer_miles: "miles",
      miles_driven: "miles",
      fuel_gallons: "fuel",
      fuel_consumed_gal: "fuel",
    },
  },
  motive: {
    label: "Motive (KeepTruckin)",
    columns: {
      trip_date: "date",
      date: "date",
      vehicle_id: "vin",
      vin: "vin",
      jurisdiction: "state",
      state: "state",
      distance: "miles",
      miles: "miles",
      fuel_purchased: "fuel",
      fuel: "fuel",
    },
  },
  geotab: {
    label: "Geotab",
    columns: {
      date_time: "date",
      date: "date",
      device_name: "vin",
      serial_number: "vin",
      vin: "vin",
      zone: "state",
      state: "state",
      distance_mi: "miles",
      distance_km: "miles", // will need conversion flag
      miles: "miles",
      fuel_used_gal: "fuel",
      fuel_used_l: "fuel", // will need conversion flag
      fuel: "fuel",
    },
  },
  custom: {
    label: "Other / Custom",
    columns: {},
  },
};

// Try to detect provider from CSV headers
function detectProvider(headers: string[]): string | null {
  const normalized = headers.map((h) => h.toLowerCase().trim().replace(/\s+/g, "_"));

  // Samsara signatures
  if (normalized.some((h) => h.includes("vehicle_name") || h.includes("odometer_miles") || h.includes("fuel_consumed_gal"))) {
    return "samsara";
  }
  // Motive signatures
  if (normalized.some((h) => h.includes("trip_date") || h.includes("fuel_purchased"))) {
    return "motive";
  }
  // Geotab signatures
  if (normalized.some((h) => h.includes("device_name") || h.includes("date_time") || h.includes("distance_km"))) {
    return "geotab";
  }
  // Generic match — already has our standard columns
  const standard = ["date", "vin", "state", "miles", "fuel"];
  if (standard.every((col) => normalized.includes(col))) {
    return "custom";
  }
  return null;
}

// Map provider headers to standard headers
function mapHeaders(headers: string[], provider: string): string[] {
  const mapping = ELD_PROVIDERS[provider]?.columns || {};
  return headers.map((h) => {
    const normalized = h.toLowerCase().trim().replace(/\s+/g, "_");
    return mapping[normalized] || normalized;
  });
}

export default function CSVImportPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [filingType, setFilingType] = useState<string>("ifta");
  const [quarter, setQuarter] = useState<string>("");
  const [year, setYear] = useState<string>(new Date().getFullYear().toString());
  const [eldProvider, setEldProvider] = useState<string>("custom");
  const [detectedProvider, setDetectedProvider] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith(".csv")) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please upload a CSV file",
        });
        return;
      }
      setFile(selectedFile);
      setParsedData(null);
    }
  };

  const parseCSV = async () => {
    if (!file) return;

    try {
      setParsing(true);
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());

      if (lines.length === 0) {
        throw new Error("CSV file is empty");
      }

      // Parse header
      const rawHeader = lines[0].split(",").map((h) => h.trim());

      // Auto-detect ELD provider if not manually selected
      const detected = detectProvider(rawHeader);
      if (detected && eldProvider === "custom") {
        setDetectedProvider(detected);
        setEldProvider(detected);
        if (detected !== "custom") {
          toast({
            title: `Detected ${ELD_PROVIDERS[detected].label} format`,
            description: "Column mapping applied automatically",
          });
        }
      }

      // Map headers using provider mapping
      const activeProvider = detected && eldProvider === "custom" ? detected : eldProvider;
      const header = activeProvider !== "custom"
        ? mapHeaders(rawHeader, activeProvider)
        : rawHeader.map((h) => h.toLowerCase().trim());

      const requiredColumns = ["date", "vin", "state", "miles", "fuel"];

      // Validate header
      const missingColumns = requiredColumns.filter((col) => !header.includes(col));
      if (missingColumns.length > 0) {
        throw new Error(
          `Missing required columns: ${missingColumns.join(", ")}. Expected: ${requiredColumns.join(", ")}. ` +
          `Try selecting your ELD provider above for automatic column mapping.`
        );
      }

      const valid: CSVRow[] = [];
      const errors: ValidationError[] = [];

      // Get column indices
      const dateIdx = header.indexOf("date");
      const vinIdx = header.indexOf("vin");
      const stateIdx = header.indexOf("state");
      const milesIdx = header.indexOf("miles");
      const fuelIdx = header.indexOf("fuel");

      // Fetch all trucks for VIN validation
      const { data: trucks } = await supabase
        .from("trucks")
        .select("vin")
        .eq("company_id", user?.company_id);

      const validVINs = new Set(trucks?.map((t) => t.vin.toUpperCase()) || []);

      // Parse data rows
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        const values = line.split(",").map((v) => v.trim());
        const row = i + 1;

        const rowData: CSVRow = {
          date: values[dateIdx] || "",
          vin: values[vinIdx] || "",
          state: values[stateIdx] || "",
          miles: values[milesIdx] || "",
          fuel: values[fuelIdx] || "",
        };

        // Validate date (YYYY-MM-DD format)
        if (!rowData.date || !/^\d{4}-\d{2}-\d{2}$/.test(rowData.date)) {
          errors.push({
            row,
            field: "date",
            message: `Invalid date format. Expected YYYY-MM-DD, got "${rowData.date}"`,
          });
        }

        // Validate VIN (17 characters)
        if (!rowData.vin || rowData.vin.length !== 17) {
          errors.push({
            row,
            field: "vin",
            message: `VIN must be exactly 17 characters, got "${rowData.vin}"`,
          });
        } else if (!validVINs.has(rowData.vin.toUpperCase())) {
          errors.push({
            row,
            field: "vin",
            message: `VIN "${rowData.vin}" not found in your trucks. Please add it first.`,
          });
        }

        // Validate state (2-letter code)
        if (!rowData.state || !/^[A-Z]{2}$/i.test(rowData.state)) {
          errors.push({
            row,
            field: "state",
            message: `State must be 2 letters, got "${rowData.state}"`,
          });
        }

        // Validate miles (positive number)
        const miles = parseFloat(rowData.miles);
        if (isNaN(miles) || miles < 0) {
          errors.push({
            row,
            field: "miles",
            message: `Miles must be a positive number, got "${rowData.miles}"`,
          });
        }

        // Validate fuel (positive number)
        const fuel = parseFloat(rowData.fuel);
        if (isNaN(fuel) || fuel < 0) {
          errors.push({
            row,
            field: "fuel",
            message: `Fuel must be a positive number, got "${rowData.fuel}"`,
          });
        }

        valid.push(rowData);
      }

      setParsedData({ valid, errors });

      if (errors.length === 0) {
        toast({
          title: "CSV validated successfully",
          description: `${valid.length} rows ready to import`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Validation errors found",
          description: `${errors.length} errors in ${valid.length} rows`,
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to parse CSV",
        description: err.message || "Please check your CSV format",
      });
    } finally {
      setParsing(false);
    }
  };

  const handleImport = async () => {
    if (!parsedData || !user?.company_id || parsedData.errors.length > 0) return;

    try {
      setUploading(true);

      // Get truck IDs from VINs
      const vins = Array.from(new Set(parsedData.valid.map((row) => row.vin.toUpperCase())));
      const { data: trucks } = await supabase
        .from("trucks")
        .select("id, vin")
        .in("vin", vins)
        .eq("company_id", user.company_id);

      const vinToTruckId = new Map(
        trucks?.map((t) => [t.vin.toUpperCase(), t.id]) || []
      );

      // Aggregate data by state for IFTA filing
      const stateData = new Map<string, { miles: number; fuel: number }>();

      for (const row of parsedData.valid) {
        const state = row.state.toUpperCase();
        const miles = parseFloat(row.miles);
        const fuel = parseFloat(row.fuel);

        if (stateData.has(state)) {
          const existing = stateData.get(state)!;
          stateData.set(state, {
            miles: existing.miles + miles,
            fuel: existing.fuel + fuel,
          });
        } else {
          stateData.set(state, { miles, fuel });
        }
      }

      // Create filing record
      const quarterStr = quarter ? `Q${quarter} ${year}` : `${year}`;
      const { data: filing, error: filingError } = await supabase
        .from("filings")
        .insert([
          {
            company_id: user.company_id,
            filing_type: filingType,
            filing_date: new Date().toISOString().split("T")[0],
            expiration_date: calculateExpirationDate(filingType, quarter, year),
            status: "pending",
            notes: `Imported from CSV: ${file?.name}\nTotal rows: ${parsedData.valid.length}\nStates: ${Array.from(stateData.keys()).join(", ")}\nPeriod: ${quarterStr}`,
          },
        ])
        .select()
        .single();

      if (filingError) throw filingError;

      // Save per-jurisdiction data to ifta_mileage table for IFTA calculator
      if (filingType === "ifta" && quarter) {
        const mileageRows = Array.from(stateData.entries()).map(
          ([state, { miles: stateMiles, fuel: stateFuel }]) => ({
            company_id: user.company_id,
            truck_id: null,
            quarter: parseInt(quarter),
            year: parseInt(year),
            jurisdiction: state,
            miles: stateMiles,
            fuel_gallons: stateFuel,
          }),
        );

        // Upsert: on conflict, add to existing values
        for (const row of mileageRows) {
          const { data: existing } = await supabase
            .from("ifta_mileage")
            .select("id, miles, fuel_gallons")
            .eq("company_id", row.company_id)
            .eq("quarter", row.quarter)
            .eq("year", row.year)
            .eq("jurisdiction", row.jurisdiction)
            .is("truck_id", null)
            .maybeSingle();

          if (existing) {
            await supabase
              .from("ifta_mileage")
              .update({
                miles: Number(existing.miles) + row.miles,
                fuel_gallons: Number(existing.fuel_gallons) + row.fuel_gallons,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existing.id);
          } else {
            await supabase.from("ifta_mileage").insert([row]);
          }
        }
      }

      toast({
        title: "Import successful",
        description: `Created ${filingType.toUpperCase()} filing with ${parsedData.valid.length} records${filingType === "ifta" ? " — data saved for IFTA calculator" : ""}`,
      });

      router.push(filingType === "ifta" ? "/dashboard/calculators/ifta" : "/dashboard/filings");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Import failed",
        description: err.message || "Failed to import data",
      });
    } finally {
      setUploading(false);
    }
  };

  const calculateExpirationDate = (
    type: string,
    quarter: string,
    year: string
  ): string => {
    if (type === "ifta" && quarter) {
      const quarterEndDates: Record<string, string> = {
        "1": `${year}-04-30`,
        "2": `${year}-07-31`,
        "3": `${year}-10-31`,
        "4": `${parseInt(year) + 1}-01-31`,
      };
      return quarterEndDates[quarter] || `${year}-12-31`;
    }
    return `${year}-12-31`;
  };

  const downloadTemplate = () => {
    const template = `date,vin,state,miles,fuel
2025-01-15,1HGBH41JXMN109186,CA,250,45.5
2025-01-15,1HGBH41JXMN109186,NV,120,22.3
2025-01-16,1HGBH41JXMN109186,AZ,300,55.8`;

    const blob = new Blob([template], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eld-import-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Template downloaded",
      description: "Use this template to format your ELD data",
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">CSV Import</h1>
          <p className="text-muted-foreground mt-1">
            Import ELD data from Samsara, KeepTruckin, or other providers
          </p>
        </div>
      </div>

      {/* ELD Provider Selection */}
      <Card className="shadow-md border-blue-200 bg-blue-50/30">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <Label className="text-sm font-medium mb-2 block">ELD Provider</Label>
              <Select value={eldProvider} onValueChange={(v) => { setEldProvider(v); setDetectedProvider(null); }}>
                <SelectTrigger className="bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ELD_PROVIDERS).map(([key, provider]) => (
                    <SelectItem key={key} value={key}>{provider.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 text-sm text-slate-600">
              {eldProvider === "custom" ? (
                <p>Upload a CSV with columns: <strong>date, vin, state, miles, fuel</strong></p>
              ) : (
                <p>
                  We will automatically map {ELD_PROVIDERS[eldProvider].label} column names to our format.
                  {detectedProvider && detectedProvider !== "custom" && (
                    <span className="ml-1 inline-flex items-center gap-1 text-green-700 font-medium">
                      <CheckCircle2 className="h-3 w-3" /> Auto-detected
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Alert>
        <FileText className="h-4 w-4" />
        <AlertTitle>CSV Format</AlertTitle>
        <AlertDescription>
          {eldProvider !== "custom" ? (
            <>Export your trip/fuel data from {ELD_PROVIDERS[eldProvider].label} as CSV and upload it below. Columns will be mapped automatically.</>
          ) : (
            <>Your CSV must include these columns: <strong>date, vin, state, miles, fuel</strong>.</>
          )}
          <br />
          Date format: YYYY-MM-DD | VIN: 17 characters | State: 2-letter code | Miles &amp; Fuel: Numbers
          <br />
          <Button
            variant="link"
            className="p-0 h-auto text-sm"
            onClick={downloadTemplate}
          >
            <Download className="h-3 w-3 mr-1" />
            Download template CSV
          </Button>
        </AlertDescription>
      </Alert>

      {/* Upload Form */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
              <Upload className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Import Settings</CardTitle>
              <CardDescription>
                Select filing type and upload your ELD data
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Filing Type */}
            <div className="space-y-2">
              <Label htmlFor="filing-type">Filing Type</Label>
              <Select value={filingType} onValueChange={setFilingType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ifta">IFTA</SelectItem>
                  <SelectItem value="irp">IRP</SelectItem>
                  <SelectItem value="hvut">HVUT</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quarter (for IFTA) */}
            {filingType === "ifta" && (
              <div className="space-y-2">
                <Label htmlFor="quarter">Quarter</Label>
                <Select value={quarter} onValueChange={setQuarter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select quarter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Q1 (Jan-Mar)</SelectItem>
                    <SelectItem value="2">Q2 (Apr-Jun)</SelectItem>
                    <SelectItem value="3">Q3 (Jul-Sep)</SelectItem>
                    <SelectItem value="4">Q4 (Oct-Dec)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Year */}
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="number"
                min="2020"
                max="2030"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">CSV File</Label>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              {file ? (
                <div className="space-y-4">
                  <FileText className="h-16 w-16 mx-auto text-blue-600" />
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium">{file.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFile(null);
                        setParsedData(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="h-16 w-16 mx-auto text-muted-foreground" />
                  <div>
                    <Label
                      htmlFor="file"
                      className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Click to upload CSV
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      ELD data from Samsara, KeepTruckin, etc.
                    </p>
                  </div>
                  <Input
                    id="file"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={parseCSV}
              disabled={!file || parsing}
              variant="outline"
            >
              {parsing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Validate CSV
                </>
              )}
            </Button>

            <Button
              onClick={handleImport}
              disabled={
                !parsedData ||
                parsedData.errors.length > 0 ||
                uploading ||
                (filingType === "ifta" && !quarter)
              }
              className="shadow-lg"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Import Data
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Validation Results */}
      {parsedData && (
        <Card className="shadow-lg">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              {parsedData.errors.length === 0 ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Validation Passed
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Validation Errors ({parsedData.errors.length})
                </>
              )}
            </CardTitle>
            <CardDescription>
              {parsedData.valid.length} rows processed
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {parsedData.errors.length > 0 && (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Row</TableHead>
                      <TableHead>Field</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.errors.slice(0, 50).map((error, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-mono">{error.row}</TableCell>
                        <TableCell className="font-medium">{error.field}</TableCell>
                        <TableCell className="text-red-600">{error.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {parsedData.errors.length > 50 && (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    ... and {parsedData.errors.length - 50} more errors
                  </p>
                )}
              </div>
            )}

            {parsedData.errors.length === 0 && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Ready to import</AlertTitle>
                <AlertDescription>
                  All {parsedData.valid.length} rows validated successfully. Click &quot;Import Data&quot; to create your filing.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
