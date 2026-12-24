"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/validators";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle, Eye, EyeOff, UserPlus, CheckCircle2, Search, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AuthShell,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";
import { freeFirstTruckLine } from "@/lib/plans";
import {
  cleanSignupCompany,
  emptySignupCompany,
  validateSignupCompany,
  type SignupCompany,
  type SignupLookupResponse,
} from "@/lib/signup-company";

type LookupState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "found"; powerUnits: number | null; drivers: number | null }
  | { kind: "manual"; message: string | null };

const COMPANY_FIELDS: { key: keyof SignupCompany; label: string; placeholder: string; optional?: boolean; autoComplete?: string }[] = [
  { key: "name", label: "Company legal name", placeholder: "Your company LLC", autoComplete: "organization" },
  { key: "mc_number", label: "MC number", placeholder: "MC-123456", optional: true },
  { key: "address", label: "Street address", placeholder: "123 Main St", optional: true, autoComplete: "address-line1" },
  { key: "city", label: "City", placeholder: "Kent", optional: true, autoComplete: "address-level2" },
  { key: "state", label: "State", placeholder: "WA", optional: true, autoComplete: "address-level1" },
  { key: "zip_code", label: "ZIP", placeholder: "98030", optional: true, autoComplete: "postal-code" },
  { key: "phone", label: "Company phone", placeholder: "(555) 123-4567", optional: true },
];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when Supabase requires email confirmation: sign-up succeeds but
  // returns no session, so sending the user to /dashboard would bounce
  // them back to /login with no explanation.
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  const [usdot, setUsdot] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ kind: "idle" });
  const [company, setCompany] = useState<SignupCompany>(emptySignupCompany());
  const [confirmed, setConfirmed] = useState(false);
  const [companyError, setCompanyError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const showCompanyFields = lookup.kind === "found" || lookup.kind === "manual";

  const runLookup = async () => {
    const dot = usdot.replace(/\D/g, "");
    if (!/^\d{1,8}$/.test(dot)) {
      setCompanyError("Enter your USDOT number (1 to 8 digits).");
      return;
    }
    setCompanyError(null);
    setConfirmed(false);
    setLookup({ kind: "loading" });
    try {
      const res = await fetch(`/api/fmcsa/signup-lookup?dot=${dot}`);
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setCompany({ ...emptySignupCompany(dot) });
        setLookup({ kind: "manual", message: err?.error || "We couldn't look that up. Enter your company details below." });
        return;
      }
      const body = (await res.json()) as SignupLookupResponse;
      if (body.found) {
        setCompany(body.company);
        setLookup({ kind: "found", powerUnits: body.fleet.powerUnits, drivers: body.fleet.drivers });
      } else {
        setCompany({ ...emptySignupCompany(dot) });
        setLookup({ kind: "manual", message: body.message });
      }
    } catch {
      setCompany({ ...emptySignupCompany(dot) });
      setLookup({ kind: "manual", message: "We couldn't look that up. Enter your company details below." });
    }
  };

  const enterManually = () => {
    const dot = usdot.replace(/\D/g, "");
    setCompany({ ...emptySignupCompany(dot) });
    setConfirmed(false);
    setCompanyError(null);
    setLookup({ kind: "manual", message: null });
  };

  const setField = (key: keyof SignupCompany, value: string) => {
    setCompany((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (data: RegisterInput) => {
    if (!showCompanyFields) {
      setCompanyError("Look up your USDOT number first, or choose to enter your company details by hand.");
      return;
    }
    const pending = cleanSignupCompany({ ...company, usdot_number: usdot.replace(/\D/g, "") });
    const invalid = validateSignupCompany(pending);
    if (invalid) {
      setCompanyError(invalid);
      return;
    }
    if (lookup.kind === "found" && !confirmed) {
      setCompanyError("Check the company details from FMCSA and tick the box to confirm them.");
      return;
    }
    setCompanyError(null);

    try {
      setLoading(true);

      const { data: signUp, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: data.full_name,
            phone: data.phone,
            // Turned into the company on first sign-in (lib/auth-context.tsx,
            // finishPendingCompany). Confirmed by the person above.
            pending_company: pending,
          },
        },
      });

      if (authError) throw authError;

      if (!signUp.session) {
        setConfirmEmail(data.email);
        return;
      }

      toast({
        title: "Account created!",
        description: "Welcome to PermitIQ Fleet. Redirecting to your dashboard...",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: err.message || "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (confirmEmail) {
    return (
      <AuthShell title="Confirm your email" subtitle="One more step to finish signing up.">
        <div className="text-center space-y-4">
          <div className="mx-auto w-14 h-14 bg-brand/10 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-brand" />
          </div>
          <p className="text-sm text-night-mute">
            We sent a confirmation link to{" "}
            <span className="font-medium text-night-ink">{confirmEmail}</span>. Click it to
            activate your account, then sign in. Your company details are saved and will be set
            up when you sign in. Check your spam folder if you don&apos;t see it.
          </p>
          <Link href="/login" className={`${authLinkClass} text-sm inline-block pt-2`}>
            Go to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      wide
      title="Create your free account"
      subtitle={freeFirstTruckLine}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={authLinkClass}>
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Company: USDOT lookup first */}
        <div className="space-y-2">
          <Label htmlFor="usdot" className={authLabelClass}>
            USDOT number
          </Label>
          <div className="flex gap-2">
            <Input
              id="usdot"
              inputMode="numeric"
              placeholder="e.g. 1234567"
              value={usdot}
              onChange={(e) => {
                setUsdot(e.target.value);
                // A new number invalidates FMCSA data pulled for the old one.
                if (lookup.kind === "found") {
                  setLookup({ kind: "idle" });
                  setConfirmed(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  runLookup();
                }
              }}
              disabled={loading || lookup.kind === "loading"}
              className={authInputClass}
            />
            <Button
              type="button"
              variant="outline"
              onClick={runLookup}
              disabled={loading || lookup.kind === "loading" || !usdot.trim()}
              className="shrink-0"
            >
              {lookup.kind === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Search className="h-4 w-4 mr-1.5" />
                  Look up
                </>
              )}
            </Button>
          </div>
          {!showCompanyFields && (
            <p className="text-xs text-night-mute">
              We fill in your company details from FMCSA&apos;s public record for you to check.{" "}
              <button type="button" onClick={enterManually} className={`${authLinkClass} text-xs`}>
                Enter them by hand instead
              </button>
            </p>
          )}
        </div>

        {showCompanyFields && (
          <div className="space-y-4 rounded-lg border border-night-line p-4">
            {lookup.kind === "found" ? (
              <p className="text-xs text-night-mute flex gap-2">
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>
                  From FMCSA&apos;s public record. Check each field and correct anything that&apos;s wrong.
                  {(lookup.powerUnits !== null || lookup.drivers !== null) && (
                    <>
                      {" "}FMCSA lists {lookup.powerUnits ?? "no"} power unit{lookup.powerUnits === 1 ? "" : "s"} and{" "}
                      {lookup.drivers ?? "no"} driver{lookup.drivers === 1 ? "" : "s"} for this USDOT number.
                    </>
                  )}
                </span>
              </p>
            ) : (
              lookup.message && (
                <p className="text-xs text-night-mute flex gap-2">
                  <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{lookup.message}</span>
                </p>
              )
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COMPANY_FIELDS.map((f) => (
                <div key={f.key} className={f.key === "name" || f.key === "address" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
                  <Label htmlFor={`company_${f.key}`} className={authLabelClass}>
                    {f.label} {f.optional && <span className="text-xs text-night-mute">(optional)</span>}
                  </Label>
                  <Input
                    id={`company_${f.key}`}
                    value={company[f.key]}
                    onChange={(e) => setField(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete}
                    maxLength={f.key === "state" ? 2 : undefined}
                    disabled={loading}
                    className={authInputClass}
                  />
                </div>
              ))}
            </div>

            {lookup.kind === "found" && (
              <label className="flex items-start gap-2 text-sm text-night-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  disabled={loading}
                  className="mt-0.5"
                />
                <span>I&apos;ve checked these company details and they are correct.</span>
              </label>
            )}
          </div>
        )}

        {companyError && (
          <p className={authErrorClass}>
            <AlertCircle className="w-3.5 h-3.5" />
            {companyError}
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="full_name" className={authLabelClass}>
            Your full name
          </Label>
          <Input
            {...register("full_name")}
            id="full_name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            disabled={loading}
            className={authInputClass}
          />
          {errors.full_name && (
            <p className={authErrorClass}>
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.full_name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className={authLabelClass}>
            Email
          </Label>
          <Input
            {...register("email")}
            id="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            disabled={loading}
            className={authInputClass}
          />
          {errors.email && (
            <p className={authErrorClass}>
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className={authLabelClass}>
            Your phone <span className="text-xs text-night-mute">(optional)</span>
          </Label>
          <Input
            {...register("phone")}
            id="phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            autoComplete="tel"
            disabled={loading}
            className={authInputClass}
          />
          {errors.phone && (
            <p className={authErrorClass}>
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className={authLabelClass}>
            Password
          </Label>
          <div className="relative">
            <Input
              {...register("password")}
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              disabled={loading}
              className={`${authInputClass} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-night-mute hover:text-night-ink transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className={authErrorClass}>
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className={authPrimaryButtonClass} disabled={loading || lookup.kind === "loading"}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Create account
            </>
          )}
        </Button>

        <p className="text-xs text-center text-night-mute">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="text-night-ink hover:text-brand underline underline-offset-2">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-night-ink hover:text-brand underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  );
}
