"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { Company } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Building,
  Building2,
  Edit,
  Save,
  X,
  Mail,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  Loader2,
  Search,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CompanyPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Company>>({});
  const [dotLookupLoading, setDotLookupLoading] = useState(false);
  const [dotLookupError, setDotLookupError] = useState<string | null>(null);

  /** Checks the database rules up front so users never see a raw Postgres error. */
  const validateForm = (): string | null => {
    if (!formData.name?.trim()) return "Company name is required.";
    const dot = formData.usdot_number?.trim() || "";
    if (!dot) return "USDOT number is required.";
    if (!/^\d{1,8}$/.test(dot)) return "USDOT number must be 1 to 8 digits.";
    return null;
  };

  // FMCSA Carrier Lookup by DOT number
  const handleDotLookup = async () => {
    const dot = formData.usdot_number?.trim();
    if (!dot || !/^\d{1,8}$/.test(dot)) {
      setDotLookupError("Enter a valid USDOT number (1-8 digits)");
      return;
    }

    setDotLookupLoading(true);
    setDotLookupError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`/api/fmcsa/lookup?dot=${dot}`, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Lookup failed");
      }

      const carrier = await response.json();

      // Auto-fill form with FMCSA data
      setFormData((prev) => ({
        ...prev,
        name: carrier.legal_name || prev.name,
        phone: carrier.phone || prev.phone,
        address: carrier.address || prev.address,
        city: carrier.city || prev.city,
        state: carrier.state || prev.state,
        zip_code: carrier.zip_code || prev.zip_code,
        mc_number: carrier.mc_number || prev.mc_number,
      }));

      toast({
        title: "Carrier found",
        description: `Auto-filled data for ${carrier.legal_name}`,
      });
    } catch (err: any) {
      setDotLookupError(err.message);
    } finally {
      setDotLookupLoading(false);
    }
  };

  const loadCompany = useCallback(async () => {
    try {
      setLoading(true);
      if (user?.company_id) {
        const { data, error } = await supabase
          .from("companies")
          .select("*")
          .eq("id", user.company_id)
          .single();

        if (error) throw error;
        setCompany(data);
        setFormData(data);
      }
    } catch (err: any) {
      console.error("Failed to load company:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.company_id]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = validateForm();
    if (invalid) {
      toast({ variant: "destructive", title: "Failed to create company", description: invalid });
      return;
    }
    try {
      setSaving(true);

      // create_company (migration 011) inserts the company and links the
      // caller as its admin in one server-side step; with RLS on, browsers
      // can neither insert companies nor change profiles.company_id.
      let { data, error } = await supabase.rpc("create_company", { company: formData });

      // Before migration 011 is applied the function does not exist
      // (PGRST202): fall back to the legacy two-step path.
      if (error?.code === "PGRST202") {
        const legacy = await supabase.from("companies").insert([formData]).select().single();
        data = legacy.data;
        error = legacy.error;
        if (!error && user && data) {
          const link = await supabase
            .from("profiles")
            .update({ company_id: data.id })
            .eq("id", user.id);
          if (link.error) throw link.error;
        }
      }

      if (error) throw error;

      setCompany(data);
      setEditing(false);

      toast({
        title: "Company created successfully",
        description: "Your company profile has been set up.",
      });

      // Force auth context to refresh by reloading
      window.location.href = "/dashboard";
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to create company",
        description: friendlyCompanyError(err),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = validateForm();
    if (invalid) {
      toast({ variant: "destructive", title: "Failed to update company", description: invalid });
      return;
    }
    try {
      setSaving(true);

      const { data, error } = await supabase
        .from("companies")
        .update(formData)
        .eq("id", company?.id)
        .select()
        .single();

      if (error) throw error;
      setCompany(data);
      setEditing(false);

      toast({
        title: "Company updated successfully",
        description: "Your changes have been saved.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to update company",
        description: friendlyCompanyError(err),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-64 mt-2" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!company && !editing) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Company Profile</h1>
          <p className="text-muted-foreground mt-2">Set up your company information</p>
        </div>
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-night-base rounded-lg">
                <Building className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>No Company Profile</CardTitle>
                <CardDescription>Get started by creating your company profile</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-slate-100 rounded-full">
                  <Building className="h-12 w-12 text-slate-400" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Welcome to PermitIQ Fleet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                You haven&apos;t set up your company profile yet. Complete your profile to start managing your fleet&apos;s compliance.
              </p>
              <Button onClick={() => setEditing(true)} size="lg" className="shadow-lg">
                <Building className="mr-2 h-5 w-5" />
                Create Company Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (editing || !company) {
    return (
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {company ? "Edit" : "Create"} Company Profile
          </h1>
          <p className="text-muted-foreground mt-2">
            {company ? "Update your company information" : "Set up your company profile to get started"}
          </p>
        </div>
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-night-base rounded-lg">
                <Building className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>
                  Enter your company details and regulatory information
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={company ? handleUpdateCompany : handleCreateCompany} className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold">Basic Information</h3>
                </div>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Company Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="ACME Transport LLC"
                      required
                      value={formData.name || ""}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={formData.phone || ""}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      disabled={saving}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="contact@company.com"
                      value={formData.email || ""}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* Regulatory Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold">Regulatory Information</h3>
                </div>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="usdot">
                      USDOT Number <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="usdot"
                        type="text"
                        placeholder="1234567"
                        required
                        inputMode="numeric"
                        pattern="\d{1,8}"
                        title="USDOT number, 1 to 8 digits"
                        value={formData.usdot_number || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, usdot_number: e.target.value });
                          setDotLookupError(null);
                        }}
                        disabled={saving || dotLookupLoading}
                        className="font-mono"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleDotLookup}
                        disabled={saving || dotLookupLoading || !formData.usdot_number}
                        className="shrink-0"
                      >
                        {dotLookupLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                        <span className="ml-2 hidden sm:inline">
                          {dotLookupLoading ? "Looking up..." : "FMCSA Lookup"}
                        </span>
                      </Button>
                    </div>
                    {dotLookupError && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {dotLookupError}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Enter your DOT number and click lookup to auto-fill company info from FMCSA
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mc">MC Number</Label>
                    <Input
                      id="mc"
                      type="text"
                      placeholder="MC-123456"
                      value={formData.mc_number || ""}
                      onChange={(e) => setFormData({ ...formData, mc_number: e.target.value })}
                      disabled={saving}
                      className="font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold">Address</h3>
                </div>
                <Separator />
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      type="text"
                      placeholder="123 Main Street"
                      value={formData.address || ""}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      disabled={saving}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        type="text"
                        placeholder="San Francisco"
                        value={formData.city || ""}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        disabled={saving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        type="text"
                        placeholder="CA"
                        maxLength={2}
                        value={formData.state || ""}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value.toUpperCase() })}
                        disabled={saving}
                        className="uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip">ZIP Code</Label>
                      <Input
                        id="zip"
                        type="text"
                        placeholder="94102"
                        value={formData.zip_code || ""}
                        onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button type="submit" disabled={saving} className="shadow-lg">
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {company ? "Save Changes" : "Create Company"}
                    </>
                  )}
                </Button>
                {company && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditing(false);
                      setFormData(company);
                    }}
                    disabled={saving}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Company Profile</h1>
          <p className="text-muted-foreground mt-2">View and manage your company information</p>
        </div>
        <Button onClick={() => setEditing(true)} className="shadow-lg">
          <Edit className="mr-2 h-4 w-4" />
          Edit Profile
        </Button>
      </div>

      {/* Company Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <Card className="lg:col-span-2 shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-night-base rounded-lg">
                <Building className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>{company.name}</CardTitle>
                <CardDescription>Company Information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </dt>
                <dd className="text-sm font-semibold">{company.email || "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone
                </dt>
                <dd className="text-sm font-semibold">{company.phone || "—"}</dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Address
                </dt>
                <dd className="text-sm font-semibold">
                  {formatAddress(company)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Regulatory Info Card */}
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Regulatory</CardTitle>
                <CardDescription className="text-xs">DOT Numbers</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <dl className="space-y-4">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  USDOT Number
                </dt>
                <dd className="text-lg font-bold font-mono">
                  {company.usdot_number || "—"}
                </dd>
              </div>
              <Separator />
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  MC Number
                </dt>
                <dd className="text-lg font-bold font-mono">
                  {company.mc_number || "—"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Status Badge */}
      <Card className="shadow-lg border-green-200 bg-green-50/30">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">Profile Complete</p>
              <p className="text-sm text-green-700">
                Your company profile is set up and ready. You can now manage your fleet.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Show whatever address parts are on file (for example "Kent, WA"). */
function formatAddress(c: Partial<Company>): string {
  const cityState = [c.city, c.state].filter(Boolean).join(", ");
  const line = [c.address, [cityState, c.zip_code].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  return line || "—";
}

/** Map database errors to plain messages. */
function friendlyCompanyError(err: any): string {
  const msg: string = err?.message || "";
  if (err?.code === "23502" || /not-null/i.test(msg)) {
    if (/usdot/i.test(msg)) return "USDOT number is required.";
    if (/name/i.test(msg)) return "Company name is required.";
    return "A required field is missing.";
  }
  if (err?.code === "23505" || /already belong/i.test(msg)) {
    return /already belong/i.test(msg)
      ? "Your account is already linked to a company."
      : "A company with these details already exists.";
  }
  if (err?.code === "42501") return "Please sign in again and retry.";
  return "Something went wrong saving your company. Please try again.";
}
