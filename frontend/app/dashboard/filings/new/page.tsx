"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { Truck } from "@/lib/supabase";

export default function NewFilingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [formData, setFormData] = useState({
    truck_id: "",
    filing_type: "UCR",
    filing_date: new Date().toISOString().split('T')[0],
    expiration_date: "",
    status: "pending",
    notes: "",
  });

  const loadTrucks = useCallback(async () => {
    if (!user?.company_id) return;

    try {
      const { data, error } = await supabase
        .from("trucks")
        .select("*")
        .eq("company_id", user.company_id)
        .eq("status", "active");

      if (error) throw error;
      setTrucks(data || []);
    } catch (err) {
      console.error("Failed to load trucks:", err);
    }
  }, [user?.company_id]);

  useEffect(() => {
    loadTrucks();
  }, [loadTrucks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.company_id) {
      setError("Please set up your company profile first");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { error: insertError } = await supabase
        .from("filings")
        .insert([
          {
            company_id: user.company_id,
            ...formData,
            truck_id: formData.truck_id || null,
          },
        ]);

      if (insertError) throw insertError;
      router.push("/dashboard/filings");
    } catch (err: any) {
      setError(err.message || "Failed to create filing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Add New Filing</h1>
      <div className="bg-white shadow rounded-lg p-6">
        {error && (
          <div className="mb-4 bg-red-50 p-4 rounded-md">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Truck *</label>
              <select
                required
                value={formData.truck_id}
                onChange={(e) => setFormData({ ...formData, truck_id: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">Select a truck</option>
                {trucks.map((truck) => (
                  <option key={truck.id} value={truck.id}>
                    {truck.year} {truck.make} {truck.model} - VIN: {truck.vin}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Filing Type *</label>
              <select
                required
                value={formData.filing_type}
                onChange={(e) => setFormData({ ...formData, filing_type: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="UCR">UCR (Unified Carrier Registration)</option>
                <option value="IFTA">IFTA (International Fuel Tax Agreement)</option>
                <option value="IRP">IRP (International Registration Plan)</option>
                <option value="BOC3">BOC-3 (Process Agent)</option>
                <option value="MEDICAL">Medical Card</option>
                <option value="INSURANCE">Insurance</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Filing Date *</label>
              <input
                type="date"
                required
                value={formData.filing_date}
                onChange={(e) => setFormData({ ...formData, filing_date: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Expiration Date *</label>
              <input
                type="date"
                required
                value={formData.expiration_date}
                onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Notes</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="Optional notes about this filing..."
              />
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Filing"}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

