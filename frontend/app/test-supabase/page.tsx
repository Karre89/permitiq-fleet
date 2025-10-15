"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestSupabasePage() {
  const [status, setStatus] = useState("Testing...");
  const [error, setError] = useState("");

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      // Test 1: Check if Supabase client is initialized
      setStatus("Testing Supabase connection...");

      // Test 2: Try to query companies table
      const { data, error } = await supabase
        .from("companies")
        .select("count")
        .limit(1);

      if (error) {
        setError(`Database Error: ${error.message}`);
        setStatus("Connection Failed");
      } else {
        setStatus("Connected to Supabase successfully!");
      }

      // Test 3: Check auth session
      const { data: sessionData } = await supabase.auth.getSession();
      console.log("Current session:", sessionData);

    } catch (err: any) {
      setError(`Error: ${err.message}`);
      setStatus("Connection Failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
        <p className="text-lg mb-4">{status}</p>
        {error && (
          <div className="bg-red-50 p-4 rounded">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}
        <div className="mt-4 text-sm text-gray-600">
          <p>URL: {process.env.NEXT_PUBLIC_SUPABASE_URL}</p>
          <p>Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...</p>
        </div>
      </div>
    </div>
  );
}

