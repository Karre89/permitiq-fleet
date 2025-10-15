"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Upload,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Download,
  Trash2,
  Eye,
  Filter,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Document {
  id: string;
  company_id: string;
  truck_id?: string;
  driver_id?: string;
  file_url: string;
  file_type: string;
  file_name: string;
  expiration_date?: string;
  created_at: string;
}

export default function DocumentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadDocuments = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      setLoading(true);

      let query = supabase
        .from("documents")
        .select("*")
        .eq("company_id", user.company_id);

      if (filter !== "all") {
        query = query.eq("file_type", filter);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, user?.company_id]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleDelete = async (docId: string) => {
    try {
      const { error } = await supabase
        .from("documents")
        .delete()
        .eq("id", docId);

      if (error) throw error;

      setDocuments(documents.filter(d => d.id !== docId));
      toast({
        title: "Document deleted",
        description: "The document has been removed.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: err.message,
      });
    }
  };

  const getDaysUntilExpiration = (dateStr?: string) => {
    if (!dateStr) return null;
    const now = new Date();
    const expiration = new Date(dateStr);
    const diff = Math.ceil((expiration.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getStatusBadge = (expirationDate?: string) => {
    const days = getDaysUntilExpiration(expirationDate);
    if (!days) return { variant: "secondary" as const, label: "No Expiration" };
    if (days < 0) return { variant: "destructive" as const, label: "Expired" };
    if (days <= 7) return { variant: "destructive" as const, label: `${days}d left` };
    if (days <= 30) return { variant: "outline" as const, label: `${days}d left` };
    return { variant: "default" as const, label: `${days}d left` };
  };

  const stats = {
    total: documents.length,
    insurance: documents.filter(d => d.file_type === "insurance").length,
    registration: documents.filter(d => d.file_type === "registration").length,
    medical: documents.filter(d => d.file_type === "medical_card").length,
    other: documents.filter(d => d.file_type === "other").length,
    expiring: documents.filter(d => {
      const days = getDaysUntilExpiration(d.expiration_date);
      return days !== null && days >= 0 && days <= 30;
    }).length,
  };

  if (!user?.company_id) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
          <p className="text-muted-foreground mt-2">Manage compliance documents</p>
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
              before managing documents.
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
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-gradient-to-br from-purple-400/10 via-pink-400/10 to-red-400/10 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="display-3 bg-gradient-to-r from-slate-900 via-purple-900 to-pink-900 bg-clip-text text-transparent">
            Documents
          </h1>
          <p className="body-emphasis text-slate-600 mt-2">Manage compliance documents with expiration tracking</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link href="/dashboard/documents/upload">
            <Button className="shadow-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
          </Link>
        </motion.div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {[
          { label: "Total", value: stats.total, gradient: "from-purple-500 to-purple-600", bg: "bg-purple-50/30", border: "border-purple-200" },
          { label: "Insurance", value: stats.insurance, gradient: "from-blue-500 to-blue-600", bg: "bg-blue-50/30", border: "border-blue-200" },
          { label: "Registration", value: stats.registration, gradient: "from-green-500 to-green-600", bg: "bg-green-50/30", border: "border-green-200" },
          { label: "Medical", value: stats.medical, gradient: "from-red-500 to-red-600", bg: "bg-red-50/30", border: "border-red-200" },
          { label: "Other", value: stats.other, gradient: "from-gray-500 to-gray-600", bg: "bg-gray-50/30", border: "border-gray-200" },
          { label: "Expiring", value: stats.expiring, gradient: "from-orange-500 to-orange-600", bg: "bg-orange-50/30", border: "border-orange-200" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
          >
            <Card className={`${stat.border} ${stat.bg}`}>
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

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
          <TabsTrigger value="registration">Registration</TabsTrigger>
          <TabsTrigger value="medical_card">Medical</TabsTrigger>
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Documents Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 w-full animate-shimmer rounded-lg" />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="shadow-lg">
            <CardContent className="py-12">
              <div className="text-center">
                <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 mb-4">
                  <FileText className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">No documents yet</h3>
                <p className="text-muted-foreground mb-6">
                  Upload insurance certificates, registrations, and medical cards
                </p>
                <Link href="/dashboard/documents/upload">
                  <Button>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Your First Document
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc, idx) => {
            const statusBadge = getStatusBadge(doc.expiration_date);
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="group hover:shadow-xl transition-all">
                  <CardHeader className="border-b">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                          <FileText className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{doc.file_name}</CardTitle>
                          <CardDescription className="uppercase text-xs">
                            {doc.file_type.replace("_", " ")}
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      {doc.expiration_date && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Expires</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {new Date(doc.expiration_date).toLocaleDateString()}
                            </span>
                            <Badge variant={statusBadge.variant}>
                              {statusBadge.label}
                            </Badge>
                          </div>
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => window.open(doc.file_url, "_blank")}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
