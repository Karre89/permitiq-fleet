"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AuthShell,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";

type ResetForm = { password: string; confirm: string };
type LinkState = "checking" | "ready" | "invalid";

/**
 * Landing page for the Supabase password-recovery email. The client is
 * configured with detectSessionInUrl, so the recovery token in the URL is
 * exchanged for a session during client start-up; getSession() waits for
 * that, so a session here means the link was valid.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetForm>();

  useEffect(() => {
    // Supabase reports expired or reused links in the URL fragment.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const hashError = hash.get("error_description");
    if (hashError) {
      setLinkError(hashError.replace(/\+/g, " "));
      setLinkState("invalid");
      return;
    }

    let cancelled = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!cancelled && event === "PASSWORD_RECOVERY" && session) setLinkState("ready");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      setLinkState((prev) => (prev === "ready" || session ? "ready" : "invalid"));
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const onSubmit = async ({ password }: ResetForm) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast({ title: "Password updated", description: "You're signed in." });
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could not update password",
        description: err.message || "Please request a new reset link and try again.",
      });
      setLoading(false);
    }
  };

  if (linkState === "checking") {
    return (
      <AuthShell title="Choose a new password">
        <div className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
        </div>
      </AuthShell>
    );
  }

  if (linkState === "invalid") {
    return (
      <AuthShell title="This link has expired" subtitle="Reset links work once and expire after a short time.">
        <div className="text-center space-y-4">
          {linkError && <p className="text-sm text-night-mute">{linkError}</p>}
          <Link href="/forgot-password" className={`${authLinkClass} text-sm inline-block`}>
            Send me a new reset link
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password" className={authLabelClass}>
            New password
          </Label>
          <div className="relative">
            <Input
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
              })}
              id="password"
              type={showPassword ? "text" : "password"}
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

        <div className="space-y-2">
          <Label htmlFor="confirm" className={authLabelClass}>
            Confirm new password
          </Label>
          <Input
            {...register("confirm", {
              required: "Please confirm your password",
              validate: (v) => v === watch("password") || "Passwords do not match",
            })}
            id="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={loading}
            className={authInputClass}
          />
          {errors.confirm && (
            <p className={authErrorClass}>
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.confirm.message}
            </p>
          )}
        </div>

        <Button type="submit" className={authPrimaryButtonClass} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save new password"
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
