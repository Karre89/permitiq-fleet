"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Loader2, AlertCircle, Mail, Shield, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const [usePassword, setUsePassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginForm>();

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (data: LoginForm) => {
    try {
      setLoading(true);

      if (usePassword && data.password) {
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
          title: "Magic link sent!",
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <pattern id="road-stripes" x="0" y="0" width="100" height="20" patternUnits="userSpaceOnUse">
            <rect x="0" y="8" width="60" height="4" fill="currentColor" className="text-blue-600" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#road-stripes)" transform="rotate(-15)" />
        </svg>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob animation-delay-2000"></div>
      </div>

      <Card className={`w-full max-w-md relative z-10 shadow-2xl border-0 backdrop-blur transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-md">
                <Truck className="w-4 h-4 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="space-y-2 text-center">
            <CardTitle className="text-3xl font-bold tracking-tight">
              Welcome back
            </CardTitle>
            <CardDescription className="text-base font-medium">
              Your fleet&apos;s compliance co-pilot
            </CardDescription>
          </div>
        </CardHeader>

        {emailSent ? (
          <>
            <CardContent className="text-center space-y-4 pb-2">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">Check your email</h3>
                <p className="text-sm text-slate-600">
                  We sent a sign-in link to{" "}
                  <span className="font-medium text-slate-900">{getValues("email")}</span>
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  Click the link in the email to sign in. Check your spam folder if you don&apos;t see it.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setEmailSent(false)}
              >
                <Mail className="mr-2 h-4 w-4" />
                Try a different email
              </Button>
              <Button
                variant="ghost"
                className="w-full text-blue-600"
                onClick={() => {
                  setEmailSent(false);
                  handleSubmit(onSubmit)();
                }}
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Resend link
              </Button>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  {...registerField("email", { required: "Email is required" })}
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  disabled={loading}
                  className="h-11"
                />
                {errors.email && (
                  <p className="text-sm text-red-600 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.email.message}
                  </p>
                )}
              </div>

              {usePassword && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      {...registerField("password", {
                        required: usePassword ? "Password is required" : false,
                        minLength: usePassword ? { value: 8, message: "Minimum 8 characters" } : undefined,
                      })}
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="********"
                      autoComplete="current-password"
                      disabled={loading}
                      className="h-11 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.password.message}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setUsePassword(!usePassword)}
                  className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-medium"
                >
                  {usePassword ? (
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> Use magic link instead</span>
                  ) : (
                    <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Use password instead</span>
                  )}
                </button>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {usePassword ? "Signing in..." : "Sending link..."}
                  </>
                ) : usePassword ? (
                  "Sign in"
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Sign-in Link
                  </>
                )}
              </Button>

              <div className="text-center text-sm text-slate-600">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Create account
                </Link>
              </div>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
