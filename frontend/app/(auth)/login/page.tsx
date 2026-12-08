"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle, Mail, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AuthShell,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";

interface LoginForm {
  email: string;
  password?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { login, loginWithPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  // Password is the default: every account created on /register has one,
  // and magic links depend on email delivery.
  const [useMagicLink, setUseMagicLink] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    try {
      setLoading(true);

      if (!useMagicLink && data.password) {
        await loginWithPassword(data.email, data.password);
        toast({
          title: "Welcome back!",
          description: "Redirecting to your dashboard...",
        });
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
          setLoading(false);
        }, 500);
      } else {
        await login(data.email);
        setEmailSent(true);
        toast({
          title: "Sign-in link sent",
          description: "Check your email for a sign-in link.",
        });
        setLoading(false);
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: err.message || "Please check your credentials and try again.",
      });
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <AuthShell title="Check your email" subtitle="Your sign-in link is on its way.">
        <div className="text-center space-y-4">
          <div className="mx-auto w-14 h-14 bg-brand/10 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-brand" />
          </div>
          <p className="text-sm text-night-mute">
            We sent a sign-in link to{" "}
            <span className="font-medium text-night-ink">{getValues("email")}</span>. Click it to
            sign in. Check your spam folder if you don&apos;t see it within a few minutes.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button
              variant="outline"
              className="w-full bg-transparent border-night-line text-night-ink hover:bg-night-base hover:text-night-ink"
              onClick={() => setEmailSent(false)}
            >
              <Mail className="mr-2 h-4 w-4" />
              Try a different email
            </Button>
            <Button
              variant="ghost"
              className="w-full text-brand hover:text-brand-hover hover:bg-night-base"
              onClick={() => {
                setEmailSent(false);
                handleSubmit(onSubmit)();
              }}
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Resend link
            </Button>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your PermitIQ Fleet account."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className={authLinkClass}>
            Create one free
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
            {...registerField("email", { required: "Email is required" })}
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

        {!useMagicLink && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className={authLabelClass}>
                Password
              </Label>
              <Link href="/forgot-password" className="text-xs text-night-mute hover:text-brand">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                {...registerField("password", {
                  required: useMagicLink ? false : "Password is required",
                })}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Your password"
                autoComplete="current-password"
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
        )}

        <Button type="submit" className={authPrimaryButtonClass} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {useMagicLink ? "Sending link..." : "Signing in..."}
            </>
          ) : useMagicLink ? (
            <>
              <Mail className="mr-2 h-4 w-4" />
              Email me a sign-in link
            </>
          ) : (
            "Sign in"
          )}
        </Button>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setUseMagicLink(!useMagicLink)}
            className="text-xs text-night-mute hover:text-night-ink font-medium"
          >
            {useMagicLink ? (
              <span className="flex items-center gap-1">
                <Lock className="w-3 h-3" /> Sign in with a password instead
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" /> Email me a sign-in link instead
              </span>
            )}
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
