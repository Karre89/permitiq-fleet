"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Upload,
  FileText,
  ArrowLeft,
  Loader2,
  Sparkles,
  CheckCircle2,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function UploadDocumentPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [formData, setFormData] = useState({
    file_type: "insurance",
    expiration_date: "",
    truck_id: "",
    driver_id: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);

      // Create preview for images
      if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setPreview(null);
      }
    }
  };

  const extractExpirationDate = async () => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "OCR not available",
        description: "OCR only works with image files (JPG, PNG)",
      });
      return;
    }

    try {
      setExtracting(true);

      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;

        // Call Claude API for OCR (you'll need to set ANTHROPIC_API_KEY)
        const response = await fetch("/api/ocr/extract-date", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64,
            documentType: formData.file_type,
          }),
        });

        if (!response.ok) {
          throw new Error("OCR extraction failed");
        }

        const data = await response.json();

        if (data.expiration_date) {
          setFormData({
            ...formData,
            expiration_date: data.expiration_date,
          });

          toast({
            title: "Expiration date extracted!",
            description: `Found: ${new Date(data.expiration_date).toLocaleDateString()}`,
          });
        } else {
          toast({
            variant: "destructive",
            title: "No date found",
            description: "Please enter the expiration date manually",
          });
        }
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "OCR failed",
        description: err.message || "Failed to extract date. Please enter manually.",
      });
    } finally {
      setExtracting(false);
    }
  };

  const handleUpload = async () => {
    if (!file || !user?.company_id) return;

    try {
      setUploading(true);

      // Upload file to Supabase Storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${user.company_id}/${formData.file_type}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("documents")
        .getPublicUrl(filePath);

      // Save metadata to database
      const { error: insertError } = await supabase
        .from("documents")
        .insert([{
          company_id: user.company_id,
          truck_id: formData.truck_id || null,
          driver_id: formData.driver_id || null,
          file_url: publicUrl,
          file_type: formData.file_type,
          file_name: file.name,
          expiration_date: formData.expiration_date || null,
        }]);

      if (insertError) throw insertError;

      toast({
        title: "Document uploaded successfully",
        description: `${file.name} has been saved.`,
      });

      router.push("/dashboard/documents");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: err.message || "Failed to upload document",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upload Document</h1>
          <p className="text-muted-foreground mt-1">
            Upload compliance documents with AI-powered expiration detection
          </p>
        </div>
      </div>

      {/* OCR Info */}
      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertTitle>AI-Powered OCR</AlertTitle>
        <AlertDescription>
          Upload an image of your document and we&apos;ll automatically extract the expiration date using AI.
          Supports insurance certificates, registration cards, and medical cards.
        </AlertDescription>
      </Alert>

      {/* Upload Form */}
      <Card className="shadow-lg">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Upload className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle>Document Details</CardTitle>
              <CardDescription>
                Upload and categorize your compliance document
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* File Type */}
            <div className="space-y-2">
              <Label htmlFor="file-type">Document Type</Label>
              <Select
                value={formData.file_type}
                onValueChange={(value) => setFormData({ ...formData, file_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="insurance">Insurance Certificate</SelectItem>
                  <SelectItem value="registration">Registration</SelectItem>
                  <SelectItem value="medical_card">Medical Card</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Expiration Date */}
            <div className="space-y-2">
              <Label htmlFor="expiration">Expiration Date</Label>
              <div className="flex gap-2">
                <Input
                  id="expiration"
                  type="date"
                  value={formData.expiration_date}
                  onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                  disabled={uploading || extracting}
                />
                {file && file.type.startsWith("image/") && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={extractExpirationDate}
                    disabled={uploading || extracting}
                    title="Extract date with AI"
                  >
                    {extracting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">File Upload</Label>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-purple-500 transition-colors">
              {preview ? (
                <div className="space-y-4">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded-lg shadow-md"
                  />
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium">{file?.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : file ? (
                <div className="space-y-4">
                  <FileText className="h-16 w-16 mx-auto text-purple-600" />
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium">{file.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="h-16 w-16 mx-auto text-muted-foreground" />
                  <div>
                    <Label
                      htmlFor="file"
                      className="cursor-pointer text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Click to upload
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      PDF, JPG, PNG up to 10MB
                    </p>
                  </div>
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="shadow-lg"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Document
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.back()}
              disabled={uploading}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
