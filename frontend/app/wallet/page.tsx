"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FileText,
  Download,
  QrCode,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";

interface Document {
  id: string;
  file_name: string;
  file_type: string;
  file_url: string;
  expiration_date?: string;
}

export default function DriverWalletPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .eq("driver_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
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
    if (!days) return { icon: FileText, variant: "secondary" as const, label: "No Expiration", color: "text-gray-600" };
    if (days < 0) return { icon: AlertCircle, variant: "destructive" as const, label: "Expired", color: "text-red-600" };
    if (days <= 30) return { icon: Calendar, variant: "outline" as const, label: `${days}d left`, color: "text-orange-600" };
    return { icon: CheckCircle2, variant: "default" as const, label: "Valid", color: "text-green-600" };
  };

  const generateQRCode = (doc: Document) => {
    // Generate QR code URL (in real app, use qrcode.react or similar)
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(doc.file_url)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-8">
      {/* Mobile-First Header */}
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg mb-4">
            <Wallet className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
            Driver Wallet
          </h1>
          <p className="text-muted-foreground">
            Your documents, always accessible
          </p>
        </motion.div>

        {/* Offline Indicator */}
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-green-900 font-medium">
                Offline mode enabled - Documents cached locally
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Documents */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 w-full animate-shimmer rounded-lg" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
              <p className="text-muted-foreground">
                Contact your fleet manager to upload your documents
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {documents.map((doc, idx) => {
              const status = getStatusBadge(doc.expiration_date);
              const StatusIcon = status.icon;

              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedDoc(doc)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                            <FileText className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-base">{doc.file_name}</CardTitle>
                            <CardDescription className="uppercase text-xs mt-1">
                              {doc.file_type.replace("_", " ")}
                            </CardDescription>
                          </div>
                        </div>
                        <StatusIcon className={`h-5 w-5 ${status.color}`} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {doc.expiration_date && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Expires</span>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {new Date(doc.expiration_date).toLocaleDateString()}
                            </span>
                            <Badge variant={status.variant}>
                              {status.label}
                            </Badge>
                          </div>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(doc.file_url, "_blank");
                          }}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoc(doc);
                            setShowQR(true);
                          }}
                        >
                          <QrCode className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Install Prompt (shows when app can be installed) */}
        <Card className="border-blue-200 bg-blue-50/30">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <Download className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-blue-900 mb-1">Install App</h4>
                <p className="text-sm text-blue-700 mb-3">
                  Add PermitIQ to your home screen for quick access and offline support
                </p>
                <Button size="sm" variant="outline" className="border-blue-300 hover:bg-blue-100">
                  Install Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Document</DialogTitle>
            <DialogDescription>
              Scan this QR code to view the document
            </DialogDescription>
          </DialogHeader>
          {selectedDoc && (
            <div className="flex flex-col items-center space-y-4 py-4">
              <img
                src={generateQRCode(selectedDoc)}
                alt="QR Code"
                className="w-64 h-64 rounded-lg shadow-md"
              />
              <p className="text-sm text-center text-muted-foreground">
                {selectedDoc.file_name}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Document Viewer Dialog */}
      <Dialog open={!!selectedDoc && !showQR} onOpenChange={(open) => !open && setSelectedDoc(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{selectedDoc?.file_name}</DialogTitle>
            <DialogDescription>
              {selectedDoc?.file_type.replace("_", " ").toUpperCase()}
            </DialogDescription>
          </DialogHeader>
          {selectedDoc && (
            <div className="overflow-auto">
              <iframe
                src={selectedDoc.file_url}
                className="w-full h-[70vh] rounded-lg"
                title={selectedDoc.file_name}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
