"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AuthShell,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>();

  const onSubmit = async ({ email }: { email: string }) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      // Same message whether or not the address has an account, so the
      // page cannot be used to discover who is registered.
      setSentTo(email);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could not send reset email",
        description: err.message || "Please wait a minute and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <AuthShell title="Check your email" subtitle="Follow the link to choose a new password.">
        <div className="text-center space-y-4">
          <div className="mx-auto w-14 h-14 bg-brand/10 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-brand" />
          </div>
          <p className="text-sm text-night-mute">
            If <span className="font-medium text-night-ink">{sentTo}</span> has a PermitIQ account,
            a password reset link is on its way. Check your spam folder if you don&apos;t see it
            within a few minutes.
          </p>
          <Link href="/login" className={`${authLinkClass} text-sm inline-block pt-2`}>
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className={authLinkClass}>
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className={authLabelClass}>
            Email
          </Label>
          <Input
            {...register("email", { required: "Email is required" })}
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
        <Button type="submit" className={authPrimaryButtonClass} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
