"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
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
import { Truck, ArrowLeft, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EditTruckPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const truckId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    vin: "",
    make: "",
    model: "",
    year: new Date().getFullYear().toString(),
    license_plate: "",
    state: "",
    status: "active",
  });

  const loadTruck = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("trucks")
        .select("*")
        .eq("id", truckId)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          vin: data.vin || "",
          make: data.make || "",
          model: data.model || "",
          year: data.year?.toString() || new Date().getFullYear().toString(),
          license_plate: data.license_plate || "",
          state: data.state || "",
          status: data.status || "active",
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to load truck",
        description: err.message || "An error occurred while loading the truck",
      });
      router.push("/dashboard/trucks");
    } finally {
      setLoading(false);
    }
  }, [truckId, toast, router]);

  useEffect(() => {
    loadTruck();
  }, [loadTruck]);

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
        .from("trucks")
        .update({
          ...formData,
          year: parseInt(formData.year),
        })
        .eq("id", truckId)
        .eq("company_id", user.company_id);

      if (error) throw error;

      toast({
        title: "Truck updated successfully",
        description: `${formData.year} ${formData.make} ${formData.model} has been updated.`,
      });

      router.push("/dashboard/trucks");
      router.refresh();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to update truck",
        description: err.message || "An error occurred while updating the truck",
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
          <h1 className="text-3xl font-bold tracking-tight">Edit Truck</h1>
          <p className="text-muted-foreground mt-1">
            Update vehicle information
          </p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
              <Truck className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Vehicle Information</CardTitle>
              <CardDescription>
                Update the details of your truck
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Grid Layout for Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* VIN */}
              <div className="space-y-2">
                <Label htmlFor="vin">
                  Vehicle Identification Number (VIN)
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="vin"
                  type="text"
                  placeholder="1HGBH41JXMN109186"
                  required
                  value={formData.vin}
                  onChange={(e) => setFormData({ ...formData, vin: e.target.value.toUpperCase() })}
                  className="font-mono"
                  disabled={saving}
                />
              </div>

              {/* License Plate */}
              <div className="space-y-2">
                <Label htmlFor="license_plate">
                  License Plate
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="license_plate"
                  type="text"
                  placeholder="ABC-1234"
                  required
                  value={formData.license_plate}
                  onChange={(e) => setFormData({ ...formData, license_plate: e.target.value.toUpperCase() })}
                  className="font-semibold"
                  disabled={saving}
                />
              </div>

              {/* Make */}
              <div className="space-y-2">
                <Label htmlFor="make">
                  Make
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="make"
                  type="text"
                  placeholder="Freightliner"
                  required
                  value={formData.make}
                  onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                  disabled={saving}
                />
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label htmlFor="model">
                  Model
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="model"
                  type="text"
                  placeholder="Cascadia"
                  required
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  disabled={saving}
                />
              </div>

              {/* Year */}
              <div className="space-y-2">
                <Label htmlFor="year">
                  Year
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="year"
                  type="number"
                  required
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  disabled={saving}
                />
              </div>

              {/* State */}
              <div className="space-y-2">
                <Label htmlFor="state">
                  State
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="state"
                  type="text"
                  placeholder="CA"
                  required
                  maxLength={2}
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value.toUpperCase() })}
                  className="font-semibold uppercase"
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
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="retired">Retired</SelectItem>
                  </SelectContent>
                </Select>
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
                    <Truck className="mr-2 h-4 w-4" />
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


