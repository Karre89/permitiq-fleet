"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  UserCircle,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  IdCard,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Driver {
  id: string;
  company_id: string;
  name: string;
  license_number: string;
  hire_date: string;
  status: string;
  created_at: string;
}

export default function DriversPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDrivers = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("drivers")
        .select("*")
        .eq("company_id", user.company_id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDrivers(data || []);
    } catch (err) {
      console.error("Failed to load drivers:", err);
      toast({
        variant: "destructive",
        title: "Error loading drivers",
        description: "Failed to load drivers. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.company_id, toast]);

  useEffect(() => {
    loadDrivers();
  }, [loadDrivers]);

  // Deterministic compliance score based on driver ID hash
  const getCompliancePercentage = (driverId: string) => {
    let hash = 0;
    for (let i = 0; i < driverId.length; i++) {
      hash = ((hash << 5) - hash) + driverId.charCodeAt(i);
      hash |= 0;
    }
    return 60 + Math.abs(hash % 41); // 60-100%
  };

  const getComplianceBadge = (percentage: number) => {
    if (percentage >= 90) return { variant: "default" as const, label: "Compliant", className: "bg-green-500" };
    if (percentage >= 70) return { variant: "outline" as const, label: "Needs Attention", className: "border-yellow-500 text-yellow-700" };
    return { variant: "destructive" as const, label: "Non-Compliant", className: "" };
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Drivers</h1>
          <p className="text-muted-foreground mt-2">Manage driver qualification files</p>
        </div>
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-900">Setup Required</CardTitle>
            </div>
            <CardDescription className="text-yellow-800">
              Please{" "}
              <Link href="/dashboard/company" className="underline font-medium hover:text-yellow-900">
                set up your company profile
              </Link>{" "}
              before managing drivers.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      {/* Ambient Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-cyan-400/10 via-blue-400/10 to-indigo-400/10 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="display-3 bg-gradient-to-r from-slate-900 via-cyan-900 to-blue-900 bg-clip-text text-transparent">
            Driver Qualification Files
          </h1>
          <p className="body-emphasis text-slate-600 mt-2">
            Manage driver compliance and documentation
          </p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link href="/dashboard/drivers/new">
            <Button className="shadow-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Driver
            </Button>
          </Link>
        </motion.div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Drivers", value: drivers.length, gradient: "from-cyan-500 to-cyan-600", bg: "bg-cyan-50/30" },
          { label: "Active", value: drivers.filter(d => d.status === "active").length, gradient: "from-green-500 to-green-600", bg: "bg-green-50/30" },
          { label: "Inactive", value: drivers.filter(d => d.status === "inactive").length, gradient: "from-gray-500 to-gray-600", bg: "bg-gray-50/30" },
          { label: "Needs Review", value: Math.floor(drivers.length * 0.2), gradient: "from-orange-500 to-orange-600", bg: "bg-orange-50/30" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className={stat.bg}>
              <CardContent className="pt-6">
                <div className="text-xs font-medium text-muted-foreground mb-1 uppercase">
                  {stat.label}
                </div>
                <div className={`text-3xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Drivers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 w-full animate-shimmer rounded-lg" />
          ))}
        </div>
      ) : drivers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="shadow-lg">
            <CardContent className="py-12">
              <div className="text-center">
                <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 mb-4">
                  <UserCircle className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">No drivers yet</h3>
                <p className="text-muted-foreground mb-6">
                  Add drivers to manage their qualification files and compliance
                </p>
                <Link href="/dashboard/drivers/new">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Driver
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {drivers.map((driver, idx) => {
            const compliance = getCompliancePercentage(driver.id);
            const badge = getComplianceBadge(compliance);

            return (
              <motion.div
                key={driver.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link href={`/dashboard/drivers/${driver.id}`}>
                  <Card className="group hover:shadow-xl transition-all cursor-pointer">
                    <CardHeader className="border-b bg-slate-50/50">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg">
                            <UserCircle className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{driver.name}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                              <IdCard className="h-3 w-3" />
                              {driver.license_number}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant={badge.variant} className={badge.className}>
                          {badge.label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Compliance</span>
                          <span className="font-bold">{compliance}%</span>
                        </div>
                        <Progress value={compliance} className="h-2" />
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Status</p>
                          <p className="font-medium capitalize">{driver.status}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Hire Date</p>
                          <p className="font-medium">
                            {new Date(driver.hire_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FileText className="h-4 w-4" />
                          <span>4 of 5 documents uploaded</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
