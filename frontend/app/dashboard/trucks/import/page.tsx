"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Download,
  Truck,
  X,
  Info,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TruckRow {
  vin: string;
  license_plate: string;
  make: string;
  model: string;
  year: string;
  state: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ParsedData {
  valid: TruckRow[];
  errors: ValidationError[];
  duplicateVINs: string[];
}

// Agency management system column mappings
const AMS_PROVIDERS: Record<string, { label: string; description: string; columns: Record<string, string> }> = {
  vertafore: {
    label: "Vertafore AMS360",
    description: "Data Schedule Export → Vehicles",
    columns: {
      vin: "vin",
      "vehicle_vin": "vin",
      year: "year",
      make: "make",
      model: "model",
      "license_plate": "license_plate",
      "license_plate_#": "license_plate",
      "license plate": "license_plate",
      "license_state": "state",
      "license state": "state",
      state: "state",
    },
  },
  applied_epic: {
    label: "Applied Epic",
    description: "Vehicle Schedule Export",
    columns: {
      vin: "vin",
      "vehicle_vin": "vin",
      year: "year",
      make: "make",
      model: "model",
      "license_plate": "license_plate",
      "license plate": "license_plate",
      "plate_number": "license_plate",
      "plate number": "license_plate",
      "license_state": "state",
      "license state": "state",
      state: "state",
      "reg_state": "state",
    },
  },
  samsara: {
    label: "Samsara Fleet",
    description: "Vehicles → Export CSV",
    columns: {
      vin: "vin",
      "vehicle_vin": "vin",
      name: "make",
      "vehicle_name": "make",
      year: "year",
      make: "make",
      model: "model",
      "license_plate": "license_plate",
      "license plate": "license_plate",
      state: "state",
    },
  },
  custom: {
    label: "Other / Custom CSV",
    description: "Standard format: vin, license_plate, make, model, year, state",
    columns: {},
  },
};

// Detect provider from CSV headers
function detectProvider(headers: string[]): string | null {
  const normalized = headers.map((h) => h.toLowerCase().trim().replace(/\s+/g, "_"));

  // Vertafore signatures: "vehicle_#", "cost_new", "gwv/gcw", "body_type"
  if (normalized.some((h) => h === "vehicle_#" || h === "cost_new" || h.includes("gwv") || h.includes("gcw") || h === "symbol/age")) {
    return "vertafore";
  }
  // Applied Epic: tends to use "plate_number" or "reg_state"
  if (normalized.some((h) => h === "plate_number" || h === "reg_state")) {
    return "applied_epic";
  }
  // Samsara: "vehicle_name", "odometer"
  if (normalized.some((h) => h === "vehicle_name" || h.includes("odometer") || h === "serial_number")) {
    return "samsara";
  }
  // Standard columns
  const standard = ["vin", "make", "model", "year"];
  if (standard.every((col) => normalized.includes(col))) {
    return "custom";
  }
  return null;
}

// Map provider headers to standard headers
function mapHeaders(headers: string[], provider: string): string[] {
  const mapping = AMS_PROVIDERS[provider]?.columns || {};
  return headers.map((h) => {
    const normalized = h.toLowerCase().trim().replace(/\s+/g, "_");
    return mapping[normalized] || normalized;
  });
}

const TEMPLATE_CSV = `vin,license_plate,make,model,year,state
1FUJGLDR5CLBP8834,ABC-1234,Freightliner,Cascadia,2022,WA
4V4NC9EH5EN171778,DEF-5678,Volvo,VNL 860,2021,OR
1XKYDP9X1MJ442156,GHI-9012,Kenworth,T680,2023,CA`;

export default function TruckImportPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [provider, setProvider] = useState<string>("custom");
  const [detectedProvider, setDetectedProvider] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "truck_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = useCallback(async (csvFile: File) => {
    setParsing(true);
    setParsedData(null);

    try {
      const text = await csvFile.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());

      if (lines.length < 2) {
        toast({ variant: "destructive", title: "Invalid CSV", description: "File must have a header row and at least one data row." });
        setParsing(false);
        return;
      }

      // Parse headers
      const rawHeaders = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));

      // Auto-detect provider
      const detected = detectProvider(rawHeaders);
      if (detected && detected !== "custom") {
        setDetectedProvider(detected);
        setProvider(detected);
        toast({ title: `Detected ${AMS_PROVIDERS[detected].label} format`, description: "Columns mapped automatically." });
      }

      const activeProvider = detected || provider;
      const mappedHeaders = mapHeaders(rawHeaders, activeProvider);

      // Check required columns exist
      const required = ["vin", "make", "model", "year"];
      const missing = required.filter((col) => !mappedHeaders.includes(col));
      if (missing.length > 0) {
        toast({
          variant: "destructive",
          title: "Missing columns",
          description: `Could not find columns: ${missing.join(", ")}. Try selecting a different provider or use the template.`,
        });
        setParsing(false);
        return;
      }

      // Parse rows
      const valid: TruckRow[] = [];
      const errors: ValidationError[] = [];
      const seenVINs = new Set<string>();

      // Fetch existing VINs to check duplicates
      const { data: existingTrucks } = await supabase
        .from("trucks")
        .select("vin")
        .eq("company_id", user?.company_id || "");
      const existingVINs = new Set((existingTrucks || []).map((t) => t.vin.toUpperCase()));

      const duplicateVINs: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
        if (values.every((v) => !v)) continue; // skip empty rows

        const row: Record<string, string> = {};
        mappedHeaders.forEach((header, idx) => {
          row[header] = values[idx] || "";
        });

        const vin = (row.vin || "").toUpperCase().trim();
        const make = (row.make || "").trim();
        const model = (row.model || "").trim();
        const yearStr = (row.year || "").trim();
        const licensePlate = (row.license_plate || "").toUpperCase().trim();
        const state = (row.state || "").toUpperCase().trim();
        const rowNum = i + 1;

        // Validate VIN
        if (!vin) {
          errors.push({ row: rowNum, field: "vin", message: "VIN is required" });
          continue;
        }
        if (vin.length !== 17) {
          errors.push({ row: rowNum, field: "vin", message: `VIN must be 17 characters (got ${vin.length})` });
          continue;
        }

        // Check duplicate within CSV
        if (seenVINs.has(vin)) {
          errors.push({ row: rowNum, field: "vin", message: "Duplicate VIN in file" });
          continue;
        }
        seenVINs.add(vin);

        // Check duplicate in database
        if (existingVINs.has(vin)) {
          duplicateVINs.push(vin);
          errors.push({ row: rowNum, field: "vin", message: "VIN already exists in your fleet" });
          continue;
        }

        // Validate make
        if (!make) {
          errors.push({ row: rowNum, field: "make", message: "Make is required" });
          continue;
        }

        // Validate model
        if (!model) {
          errors.push({ row: rowNum, field: "model", message: "Model is required" });
          continue;
        }

        // Validate year
        const year = parseInt(yearStr);
        if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 2) {
          errors.push({ row: rowNum, field: "year", message: `Invalid year: ${yearStr}` });
          continue;
        }

        // Validate state (optional but must be 2 chars if provided)
        if (state && !/^[A-Z]{2}$/.test(state)) {
          errors.push({ row: rowNum, field: "state", message: `State must be 2-letter code (got "${state}")` });
          continue;
        }

        valid.push({
          vin,
          license_plate: licensePlate || "PENDING",
          make,
          model,
          year: yearStr,
          state: state || "XX",
        });
      }

      setParsedData({ valid, errors, duplicateVINs });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Parse error", description: err.message });
    } finally {
      setParsing(false);
    }
  }, [provider, user?.company_id, toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.name.endsWith(".csv")) {
      toast({ variant: "destructive", title: "Invalid file", description: "Please upload a CSV file." });
      return;
    }

    setFile(selected);
    setParsedData(null);
    setDetectedProvider(null);
    parseCSV(selected);
  };

  const handleImport = async () => {
    if (!parsedData?.valid.length || !user?.company_id) return;

    setImporting(true);
    try {
      const rows = parsedData.valid.map((row) => ({
        company_id: user.company_id,
        vin: row.vin,
        license_plate: row.license_plate,
        make: row.make,
        model: row.model,
        year: parseInt(row.year),
        state: row.state,
        status: "active",
      }));

      // Insert in batches of 50
      const batchSize = 50;
      let imported = 0;

      for (let i = 0; i < rows.length; i += batchSize) {
        const batch = rows.slice(i, i + batchSize);
        const { error } = await supabase.from("trucks").insert(batch);
        if (error) throw error;
        imported += batch.length;
      }

      toast({
        title: `${imported} trucks imported`,
        description: `Successfully added ${imported} vehicles to your fleet.`,
      });

      router.push("/dashboard/trucks");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Import failed",
        description: err.message || "Failed to import trucks. Check for duplicate VINs.",
      });
    } finally {
      setImporting(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setParsedData(null);
    setDetectedProvider(null);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Import Trucks</h1>
          <p className="text-muted-foreground mt-1">
            Bulk import vehicles from your agency management system
          </p>
        </div>
      </div>

      {/* Provider Selection */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
              <Truck className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Step 1: Select Source</CardTitle>
              <CardDescription>
                Choose where your vehicle list is coming from. We will auto-map the columns.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Data Source</label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AMS_PROVIDERS).map(([key, info]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        {key === detectedProvider && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">
                            Detected
                          </Badge>
                        )}
                        {info.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500">{AMS_PROVIDERS[provider]?.description}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Need a template?</label>
              <Button variant="outline" onClick={downloadTemplate} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download CSV Template
              </Button>
              <p className="text-xs text-slate-500">
                Standard format: vin, license_plate, make, model, year, state
              </p>
            </div>
          </div>

          {provider === "vertafore" && (
            <Alert className="mt-4 border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 text-sm">
                In AMS360: Operation → Data Schedule → Export → Select &quot;Vehicles&quot; → Save as CSV.
                We will map VIN, Year, Make, Model, License Plate, and License State automatically.
              </AlertDescription>
            </Alert>
          )}

          {provider === "applied_epic" && (
            <Alert className="mt-4 border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 text-sm">
                In Applied Epic: Policy → Vehicle Schedule → Export to CSV.
                We will map VIN, Year, Make, Model, License Plate, and State automatically.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <CardTitle>Step 2: Upload CSV</CardTitle>
          <CardDescription>Upload your vehicle list. We will validate every row before importing.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {!file ? (
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all">
              <Upload className="h-10 w-10 text-slate-400 mb-3" />
              <p className="text-sm text-slate-600 font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-slate-400 mt-1">CSV files only</p>
              <input type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            </label>
          ) : (
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={clearFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {parsing && (
            <div className="flex items-center gap-2 mt-4 text-blue-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Parsing and validating rows...</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Validation Results */}
      {parsedData && (
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle>Step 3: Review & Import</CardTitle>
            <CardDescription>Review the parsed data before importing.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {/* Summary */}
            <div className="flex gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  {parsedData.valid.length} valid trucks
                </span>
              </div>
              {parsedData.errors.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-lg border border-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">
                    {parsedData.errors.length} errors (skipped)
                  </span>
                </div>
              )}
              {parsedData.duplicateVINs.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-lg border border-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800">
                    {parsedData.duplicateVINs.length} already in fleet
                  </span>
                </div>
              )}
            </div>

            {/* Valid Trucks Preview */}
            {parsedData.valid.length > 0 && (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>VIN</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Make</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>License Plate</TableHead>
                      <TableHead>State</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.valid.slice(0, 20).map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="text-slate-500">{idx + 1}</TableCell>
                        <TableCell className="font-mono text-xs">{row.vin}</TableCell>
                        <TableCell>{row.year}</TableCell>
                        <TableCell>{row.make}</TableCell>
                        <TableCell>{row.model}</TableCell>
                        <TableCell className="font-semibold">{row.license_plate}</TableCell>
                        <TableCell>{row.state}</TableCell>
                      </TableRow>
                    ))}
                    {parsedData.valid.length > 20 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-sm text-slate-500">
                          ...and {parsedData.valid.length - 20} more trucks
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Errors */}
            {parsedData.errors.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-red-800 mb-2">Errors (these rows will be skipped)</h4>
                <div className="rounded-md border border-red-200 bg-red-50/50 max-h-48 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-red-800">Row</TableHead>
                        <TableHead className="text-red-800">Field</TableHead>
                        <TableHead className="text-red-800">Error</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.errors.map((err, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="text-red-700">{err.row}</TableCell>
                          <TableCell className="text-red-700 font-mono text-xs">{err.field}</TableCell>
                          <TableCell className="text-red-700 text-sm">{err.message}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Import Button */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                onClick={handleImport}
                disabled={importing || parsedData.valid.length === 0}
                className="shadow-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                {importing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing {parsedData.valid.length} trucks...
                  </>
                ) : (
                  <>
                    <Truck className="mr-2 h-4 w-4" />
                    Import {parsedData.valid.length} Trucks
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={clearFile} disabled={importing}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
