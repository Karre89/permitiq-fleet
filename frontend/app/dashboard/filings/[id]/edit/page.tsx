"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { Truck } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { FileText, ArrowLeft, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EditFilingPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const filingId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [formData, setFormData] = useState({
    truck_id: "",
    filing_type: "UCR",
    filing_date: "",
    expiration_date: "",
    status: "pending",
    notes: "",
  });

  const loadFiling = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("filings")
        .select("*")
        .eq("id", filingId)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          truck_id: data.truck_id || "",
          filing_type: data.filing_type || "UCR",
          filing_date: data.filing_date || "",
          expiration_date: data.expiration_date || "",
          status: data.status || "pending",
          notes: data.notes || "",
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to load filing",
        description: err.message || "An error occurred while loading the filing",
      });
      router.push("/dashboard/filings");
    } finally {
      setLoading(false);
    }
  }, [filingId, toast, router]);

  const loadTrucks = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      const { data, error } = await supabase
        .from("trucks")
        .select("*")
        .eq("company_id", user.company_id)
        .eq("status", "active");

      if (error) throw error;
      setTrucks(data || []);
    } catch (err) {
      console.error("Failed to load trucks:", err);
    }
  }, [user?.company_id]);

  useEffect(() => {
    loadFiling();
    loadTrucks();
  }, [loadFiling, loadTrucks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.company_id) {
      toast({
        variant: "destructive",
        title: "Setup Required",
        description: "Please set up your company profile first",
      });
      return;
    }

    try {
      setSaving(true);

      const { error } = await supabase
        .from("filings")
        .update({
          ...formData,
          truck_id: formData.truck_id || null,
        })
        .eq("id", filingId)
        .eq("company_id", user.company_id);

      if (error) throw error;

      toast({
        title: "Filing updated successfully",
        description: `${formData.filing_type} filing has been updated.`,
      });

      router.push("/dashboard/filings");
      router.refresh();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to update filing",
        description: err.message || "An error occurred while updating the filing",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Filing</h1>
          <p className="text-muted-foreground mt-1">
            Update compliance filing information
          </p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Filing Information</CardTitle>
              <CardDescription>
                Update the details of your compliance filing
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Grid Layout for Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Truck */}
              <div className="space-y-2">
                <Label htmlFor="truck_id">Truck (Optional)</Label>
                <Select
                  value={formData.truck_id}
                  onValueChange={(value) => setFormData({ ...formData, truck_id: value })}
                  disabled={saving}
                >
                  <SelectTrigger id="truck_id">
                    <SelectValue placeholder="Select a truck" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {trucks.map((truck) => (
                      <SelectItem key={truck.id} value={truck.id}>
                        {truck.year} {truck.make} {truck.model} - {truck.license_plate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filing Type */}
              <div className="space-y-2">
                <Label htmlFor="filing_type">
                  Filing Type
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Select
                  value={formData.filing_type}
                  onValueChange={(value) => setFormData({ ...formData, filing_type: value })}
                  disabled={saving}
                >
                  <SelectTrigger id="filing_type">
                    <SelectValue placeholder="Select filing type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UCR">UCR (Unified Carrier Registration)</SelectItem>
                    <SelectItem value="IFTA">IFTA (International Fuel Tax Agreement)</SelectItem>
                    <SelectItem value="IRP">IRP (International Registration Plan)</SelectItem>
                    <SelectItem value="BOC3">BOC-3 (Process Agent)</SelectItem>
                    <SelectItem value="MEDICAL">Medical Card</SelectItem>
                    <SelectItem value="INSURANCE">Insurance</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filing Date */}
              <div className="space-y-2">
                <Label htmlFor="filing_date">
                  Filing Date
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="filing_date"
                  type="date"
                  required
                  value={formData.filing_date}
                  onChange={(e) => setFormData({ ...formData, filing_date: e.target.value })}
                  disabled={saving}
                />
              </div>

              {/* Expiration Date */}
              <div className="space-y-2">
                <Label htmlFor="expiration_date">
                  Expiration Date
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="expiration_date"
                  type="date"
                  required
                  value={formData.expiration_date}
                  onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                  disabled={saving}
                />
              </div>

              {/* Status */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="status">
                  Status
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                  disabled={saving}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="filed">Filed</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="expiring_soon">Expiring Soon</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  disabled={saving}
                  placeholder="Optional notes about this filing..."
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="submit"
                disabled={saving}
                className="shadow-lg"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
