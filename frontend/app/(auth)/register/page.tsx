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
import { Loader2, AlertCircle, Eye, EyeOff, UserPlus, CheckCircle2 } from "lucide-react";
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

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Set when Supabase requires email confirmation: sign-up succeeds but
  // returns no session, so sending the user to /dashboard would bounce
  // them back to /login with no explanation.
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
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
            activate your account, then sign in. Check your spam folder if you don&apos;t see it.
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
        <div className="space-y-2">
          <Label htmlFor="full_name" className={authLabelClass}>
            Full name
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
            Phone <span className="text-xs text-night-mute">(optional)</span>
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

        <Button type="submit" className={authPrimaryButtonClass} disabled={loading}>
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
