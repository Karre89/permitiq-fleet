"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Truck, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function NewTruckPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vin: "",
    make: "",
    model: "",
    year: new Date().getFullYear().toString(),
    license_plate: "",
    state: "",
    status: "active",
  });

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
      setLoading(true);

      const { error: insertError } = await supabase
        .from("trucks")
        .insert([
          {
            company_id: user.company_id,
            ...formData,
            year: parseInt(formData.year),
          },
        ]);

      if (insertError) throw insertError;

      toast({
        title: "Truck added successfully",
        description: `${formData.year} ${formData.make} ${formData.model} has been added to your fleet.`,
      });

      router.push("/dashboard/trucks");
      router.refresh();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to create truck",
        description: err.message || "An error occurred while creating the truck",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Truck</h1>
          <p className="text-muted-foreground mt-1">
            Register a new vehicle to your fleet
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
                Enter the details of your new truck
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                  disabled={loading}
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
                disabled={loading}
                className="shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Truck className="mr-2 h-4 w-4" />
                    Create Truck
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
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