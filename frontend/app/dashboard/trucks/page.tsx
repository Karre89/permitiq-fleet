"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import type { Truck, Filing, Document as DocType } from "@/lib/supabase";
import { calculateTruckCompliance, getScoreColor } from "@/lib/compliance";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Truck as TruckIcon, Plus, MoreVertical, Edit, Trash2, AlertCircle, Gauge, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const filterTabs = [
  { value: "all", label: "All Trucks" },
  { value: "active", label: "Active" },
  { value: "maintenance", label: "Maintenance" },
  { value: "retired", label: "Retired" },
];

export default function TrucksPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [companyFilings, setCompanyFilings] = useState<Filing[]>([]);
  const [companyDocuments, setCompanyDocuments] = useState<DocType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [truckToDelete, setTruckToDelete] = useState<string | null>(null);

  const loadTrucks = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      let query = supabase
        .from("trucks")
        .select("*")
        .eq("company_id", user.company_id);

      if (filter !== "all") {
        query = query.eq("status", filter);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      setTrucks(data || []);

      // Fetch filings and documents for compliance scoring
      const [filingsResult, docsResult] = await Promise.all([
        supabase.from("filings").select("*").eq("company_id", user.company_id),
        supabase.from("documents").select("*").eq("company_id", user.company_id),
      ]);
      setCompanyFilings(filingsResult.data || []);
      setCompanyDocuments(docsResult.data || []);
    } catch (err) {
      console.error("Failed to load trucks:", err);
      toast({
        variant: "destructive",
        title: "Error loading trucks",
        description: "Failed to load trucks. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [filter, toast, user?.company_id]);

  useEffect(() => {
    loadTrucks();
  }, [loadTrucks]);

  const handleDeleteClick = (truckId: string) => {
    setTruckToDelete(truckId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!truckToDelete) return;

    try {
      const { error } = await supabase
        .from("trucks")
        .delete()
        .eq("id", truckToDelete);

      if (error) throw error;

      setTrucks(trucks.filter((t) => t.id !== truckToDelete));
      toast({
        title: "Truck deleted",
        description: "The truck has been successfully removed.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: err.message || "Failed to delete truck",
      });
    } finally {
      setDeleteDialogOpen(false);
      setTruckToDelete(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; className?: string }> = {
      active: { variant: "default", className: "bg-green-500 hover:bg-green-600" },
      maintenance: { variant: "outline", className: "border-orange-500 text-orange-700" },
      retired: { variant: "secondary" },
    };
    return variants[status] || variants.active;
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trucks</h1>
          <p className="text-muted-foreground mt-2">Manage your fleet vehicles</p>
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
              before adding trucks.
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
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-gradient-to-br from-green-400/10 via-emerald-400/10 to-teal-400/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-gradient-to-tl from-blue-400/10 via-green-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse-slow animation-delay-2000" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="display-3 bg-gradient-to-r from-slate-900 via-green-900 to-emerald-900 bg-clip-text text-transparent">
            Trucks
          </h1>
          <p className="body-emphasis text-slate-600 mt-2">
            Manage your fleet of {trucks.length} {trucks.length === 1 ? "vehicle" : "vehicles"}
          </p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button asChild variant="outline" className="shadow-md">
              <Link href="/dashboard/trucks/import">
                <Upload className="mr-2 h-4 w-4" />
                Import CSV
              </Link>
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button asChild className="shadow-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 glow-green">
              <Link href="/dashboard/trucks/new">
                <Plus className="mr-2 h-4 w-4" />
                Add Truck
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Filter Tabs */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            {filterTabs.map((tab) => (
              <Button
                key={tab.value}
                variant={filter === tab.value ? "default" : "outline"}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "transition-all duration-200",
                  filter === tab.value && "shadow-md"
                )}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Trucks Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-md">
                <TruckIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>Fleet Vehicles</CardTitle>
                <CardDescription>
                  {filter === "all" ? "All trucks" : `Trucks with status: ${filter}`}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4"
                  >
                    <div className="h-12 flex-1 animate-shimmer rounded-lg" />
                    <div className="h-12 w-24 animate-shimmer rounded-lg" />
                  </motion.div>
                ))}
              </div>
            ) : trucks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-12 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10 animate-pulse-slow" />
                <div className="relative z-10">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                    className="flex justify-center mb-4"
                  >
                    <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg">
                      <TruckIcon className="h-10 w-10 text-white" />
                    </div>
                  </motion.div>
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-lg font-semibold mb-2 text-green-900"
                  >
                    No trucks found
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-green-700 mb-4"
                  >
                    {filter === "all"
                      ? "Get started by adding your first truck to the fleet."
                      : `No trucks with status: ${filter}`}
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button asChild className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg">
                      <Link href="/dashboard/trucks/new">
                        <Plus className="mr-2 h-4 w-4" />
                        Add your first truck
                      </Link>
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>VIN</TableHead>
                    <TableHead>License Plate</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Compliance</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trucks.map((truck, idx) => {
                    const statusConfig = getStatusBadge(truck.status);
                    return (
                      <motion.tr
                        key={truck.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        className="group hover:bg-muted/50 transition-colors border-b"
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <motion.div
                              whileHover={{ rotate: 5, scale: 1.1 }}
                              transition={{ type: "spring", stiffness: 400, damping: 10 }}
                              className="p-2 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg shadow-sm"
                            >
                              <TruckIcon className="h-4 w-4 text-white" />
                            </motion.div>
                            <div>
                              <div className="font-semibold">
                                {truck.year} {truck.make} {truck.model}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{truck.vin}</TableCell>
                        <TableCell className="font-semibold">{truck.license_plate}</TableCell>
                        <TableCell>{truck.state}</TableCell>
                        <TableCell>
                          <Badge
                            variant={statusConfig.variant}
                            className={statusConfig.className}
                          >
                            {truck.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {(() => {
                            const score = calculateTruckCompliance(truck, companyFilings, companyDocuments);
                            const colors = getScoreColor(score.score);
                            return (
                              <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold ${colors.bg} ${colors.text}`}>
                                <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                                {score.score}%
                                <span className="font-normal opacity-75">
                                  ({score.compliantCount}/{score.totalCount})
                                </span>
                              </div>
                            );
                          })()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link href={`/dashboard/trucks/${truck.id}/edit`}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(truck.id)}
                                className="text-red-600 focus:text-red-700"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Truck</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this truck? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}



