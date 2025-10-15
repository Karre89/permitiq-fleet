"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Download,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface CSVRow {
  date: string;
  vin: string;
  state: string;
  miles: number;
  fuel: number;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface StateAggregate {
  state: string;
  miles: number;
  fuel: number;
  mpg: number;
}

export default function ImportCSVPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedData, setParsedData] = useState<CSVRow[]>([]);
  const [aggregates, setAggregates] = useState<StateAggregate[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [filingType, setFilingType] = useState("IFTA");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setParsedData([]);
      setAggregates([]);
      setErrors([]);
    }
  };

  const parseCSV = useCallback(async () => {
    if (!file) return;

    try {
      setParsing(true);
      setErrors([]);

      const text = await file.text();
      const lines = text.split("\n").filter(line => line.trim());
      const headers = lines[0].toLowerCase().split(",").map(h => h.trim());

      // Validate headers
      const requiredHeaders = ["date", "vin", "state", "miles", "fuel"];
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));

      if (missingHeaders.length > 0) {
        setErrors([{
          row: 0,
          field: "headers",
          message: `Missing required columns: ${missingHeaders.join(", ")}`
        }]);
        return;
      }

      const validationErrors: ValidationError[] = [];
      const rows: CSVRow[] = [];

      // Parse rows
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim());
        const row: any = {};

        headers.forEach((header, idx) => {
          row[header] = values[idx];
        });

        // Validate date
        const date = new Date(row.date);
        if (isNaN(date.getTime())) {
          validationErrors.push({
            row: i + 1,
            field: "date",
            message: `Invalid date format: ${row.date}`
          });
          continue;
        }

        // Validate VIN (should be 17 characters)
        if (!row.vin || row.vin.length !== 17) {
          validationErrors.push({
            row: i + 1,
            field: "vin",
            message: `VIN must be exactly 17 characters`
          });
          continue;
        }

        // Validate state (2-letter code)
        if (!row.state || row.state.length !== 2) {
          validationErrors.push({
            row: i + 1,
            field: "state",
            message: `State must be 2-letter code`
          });
          continue;
        }

        // Validate miles and fuel (positive numbers)
        const miles = parseFloat(row.miles);
        const fuel = parseFloat(row.fuel);

        if (isNaN(miles) || miles < 0) {
          validationErrors.push({
            row: i + 1,
            field: "miles",
            message: `Miles must be a positive number`
          });
          continue;
        }

        if (isNaN(fuel) || fuel < 0) {
          validationErrors.push({
            row: i + 1,
            field: "fuel",
            message: `Fuel must be a positive number`
          });
          continue;
        }

        rows.push({
          date: row.date,
          vin: row.vin.toUpperCase(),
          state: row.state.toUpperCase(),
          miles,
          fuel,
        });
      }

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      setParsedData(rows);

      // Calculate state aggregates
      const stateMap = new Map<string, { miles: number; fuel: number }>();

      rows.forEach(row => {
        const existing = stateMap.get(row.state) || { miles: 0, fuel: 0 };
        stateMap.set(row.state, {
          miles: existing.miles + row.miles,
          fuel: existing.fuel + row.fuel,
        });
      });

      const aggregated: StateAggregate[] = Array.from(stateMap.entries())
        .map(([state, data]) => ({
          state,
          miles: data.miles,
          fuel: data.fuel,
          mpg: data.miles / data.fuel,
        }))
        .sort((a, b) => b.miles - a.miles);

      setAggregates(aggregated);

      toast({
        title: "CSV parsed successfully",
        description: `Parsed ${rows.length} rows across ${aggregated.length} states.`,
      });

    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Parse failed",
        description: err.message || "Failed to parse CSV file",
      });
    } finally {
      setParsing(false);
    }
  }, [file, toast]);

  const handleImport = async () => {
    if (!user?.company_id || aggregates.length === 0) return;

    try {
      setImporting(true);

      // Create filing record
      const { data: filing, error: filingError } = await supabase
        .from("filings")
        .insert([{
          company_id: user.company_id,
          filing_type: filingType,
          filing_date: new Date().toISOString().split("T")[0],
          expiration_date: getExpirationDate(),
          status: "pending",
          notes: `Imported from CSV: ${file?.name}`,
        }])
        .select()
        .single();

      if (filingError) throw filingError;

      toast({
        title: "Import successful",
        description: `Created ${filingType} filing with ${aggregates.length} states.`,
      });

      router.push("/dashboard/filings");

    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Import failed",
        description: err.message || "Failed to import data",
      });
    } finally {
      setImporting(false);
    }
  };

  const getExpirationDate = () => {
    const now = new Date();
    if (filingType === "IFTA") {
      // IFTA is quarterly - expires end of next quarter
      const quarter = Math.floor(now.getMonth() / 3);
      const nextQuarter = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
      return nextQuarter.toISOString().split("T")[0];
    }
    // Default: 1 year from now
    return new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
      .toISOString()
      .split("T")[0];
  };

  const downloadSample = () => {
    const csv = `date,vin,state,miles,fuel
2025-01-15,1HGBH41JXMN109186,CA,350,45.5
2025-01-15,1HGBH41JXMN109186,NV,120,18.2
2025-01-16,1HGBH41JXMN109186,AZ,280,38.7`;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_eld_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Import ELD Data</h1>
          <p className="text-muted-foreground mt-1">
            Upload CSV file from your ELD provider
          </p>
        </div>
      </div>

      {/* Sample CSV Download */}
      <Alert>
        <Download className="h-4 w-4" />
        <AlertTitle>Need a sample CSV?</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>Download our sample CSV to see the required format</span>
          <Button variant="outline" size="sm" onClick={downloadSample}>
            <Download className="mr-2 h-4 w-4" />
            Download Sample
          </Button>
        </AlertDescription>
      </Alert>

      {/* Upload Card */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
              <Upload className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Upload CSV File</CardTitle>
              <CardDescription>
                Select your ELD data export (CSV format)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="filing-type">Filing Type</Label>
              <Select value={filingType} onValueChange={setFilingType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IFTA">IFTA (Quarterly)</SelectItem>
                  <SelectItem value="IRP">IRP (Annual)</SelectItem>
                  <SelectItem value="UCR">UCR (Annual)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="file">CSV File</Label>
              <Input
                id="file"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={parsing || importing}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={parseCSV}
              disabled={!file || parsing || importing}
            >
              {parsing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Parsing...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Parse CSV
                </>
              )}
            </Button>

            {file && !parsing && (
              <Button
                variant="outline"
                onClick={() => {
                  setFile(null);
                  setParsedData([]);
                  setAggregates([]);
                  setErrors([]);
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Validation Errors ({errors.length})</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 mt-2">
                {errors.slice(0, 10).map((err, idx) => (
                  <li key={idx}>
                    Row {err.row}, {err.field}: {err.message}
                  </li>
                ))}
                {errors.length > 10 && (
                  <li className="text-xs italic">
                    ...and {errors.length - 10} more errors
                  </li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        </motion.div>
      )}

      {/* State Aggregates */}
      {aggregates.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="shadow-lg">
            <CardHeader className="border-b bg-green-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle>Parsed Data Ready</CardTitle>
                    <CardDescription>
                      {parsedData.length} rows aggregated across {aggregates.length} states
                    </CardDescription>
                  </div>
                </div>
                <Button
                  onClick={handleImport}
                  disabled={importing}
                  className="shadow-lg"
                >
                  {importing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Import Filing
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>State</TableHead>
                      <TableHead className="text-right">Total Miles</TableHead>
                      <TableHead className="text-right">Total Fuel (gal)</TableHead>
                      <TableHead className="text-right">MPG</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {aggregates.map((agg) => (
                      <TableRow key={agg.state}>
                        <TableCell className="font-bold font-mono">
                          {agg.state}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {agg.miles.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {agg.fuel.toLocaleString(undefined, {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {agg.mpg.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-slate-50 font-bold">
                      <TableCell>TOTAL</TableCell>
                      <TableCell className="text-right font-mono">
                        {aggregates
                          .reduce((sum, a) => sum + a.miles, 0)
                          .toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {aggregates
                          .reduce((sum, a) => sum + a.fuel, 0)
                          .toLocaleString(undefined, {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {(
                          aggregates.reduce((sum, a) => sum + a.miles, 0) /
                          aggregates.reduce((sum, a) => sum + a.fuel, 0)
                        ).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
