// SMS notification Edge Function for PermitIQ Fleet
// Sends urgent expiration alerts via Twilio SMS

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID")!;
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN")!;
const TWILIO_PHONE_NUMBER = Deno.env.get("TWILIO_PHONE_NUMBER")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface UrgentItem {
  type: "filing" | "document";
  name: string;
  expiration_date: string;
  days_until_expiration: number;
}

serve(async (req) => {
  try {
    // Verify this is a cron job or authenticated request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response("Unauthorized", { status: 401 });
    }

    console.log("Starting urgent SMS alert check...");

    // Get urgent items (expiring in 7 days or less)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const today = new Date().toISOString().split("T")[0];

    // Fixed FK path: filings -> companies -> profiles (nested through companies)
    const { data: filings, error: filingsError } = await supabase
      .from("filings")
      .select(`
        id,
        filing_type,
        expiration_date,
        company_id,
        companies (
          name,
          profiles (phone, full_name, email)
        )
      `)
      .gte("expiration_date", today)
      .lte("expiration_date", sevenDaysFromNow.toISOString().split("T")[0])
      .eq("status", "pending");

    if (filingsError) throw filingsError;

    // Get urgent documents
    const { data: documents, error: docsError } = await supabase
      .from("documents")
      .select(`
        id,
        file_name,
        file_type,
        expiration_date,
        company_id,
        companies (
          name,
          profiles (phone, full_name, email)
        )
      `)
      .gte("expiration_date", today)
      .lte("expiration_date", sevenDaysFromNow.toISOString().split("T")[0])
      .not("expiration_date", "is", null);

    if (docsError) throw docsError;

    // Group urgent items by user phone number
    const userAlerts = new Map<string, { name: string; items: UrgentItem[] }>();
    const now = new Date();

    // Process filings — profiles are nested under companies
    filings?.forEach((filing: any) => {
      const expirationDate = new Date(filing.expiration_date);
      const daysUntil = Math.ceil(
        (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      const profiles = filing.companies?.profiles || [];

      profiles.forEach((profile: any) => {
        if (!profile.phone) return;

        const phone = normalizePhoneNumber(profile.phone);
        if (!phone) return;

        const userData = userAlerts.get(phone) || {
          name: profile.full_name || (profile.email ? profile.email.split("@")[0] : "User"),
          items: [],
        };

        userData.items.push({
          type: "filing",
          name: filing.filing_type,
          expiration_date: filing.expiration_date,
          days_until_expiration: daysUntil,
        });

        userAlerts.set(phone, userData);
      });
    });

    // Process documents — profiles are nested under companies
    documents?.forEach((doc: any) => {
      const expirationDate = new Date(doc.expiration_date);
      const daysUntil = Math.ceil(
        (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      const profiles = doc.companies?.profiles || [];

      profiles.forEach((profile: any) => {
        if (!profile.phone) return;

        const phone = normalizePhoneNumber(profile.phone);
        if (!phone) return;

        const userData = userAlerts.get(phone) || {
          name: profile.full_name || (profile.email ? profile.email.split("@")[0] : "User"),
          items: [],
        };

        userData.items.push({
          type: "document",
          name: `${doc.file_type}`,
          expiration_date: doc.expiration_date,
          days_until_expiration: daysUntil,
        });

        userAlerts.set(phone, userData);
      });
    });

    console.log(`Found urgent items for ${userAlerts.size} users with phone numbers`);

    // Send SMS messages
    const smsResults = [];
    for (const [phone, userData] of userAlerts.entries()) {
      try {
        const result = await sendUrgentSMS(phone, userData.name, userData.items);
        smsResults.push({ phone, success: true, result });
      } catch (error: any) {
        console.error(`Failed to send SMS to ${phone}:`, error);
        smsResults.push({ phone, success: false, error: error.message });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        totalUsers: userAlerts.size,
        smsResults,
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in send-sms-alerts:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

function normalizePhoneNumber(phone: string): string | null {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, "");

  // Must be 10 or 11 digits (US numbers)
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  } else if (cleaned.length === 11 && cleaned.startsWith("1")) {
    return `+${cleaned}`;
  } else if (cleaned.length > 11) {
    return `+${cleaned}`;
  }

  return null;
}

async function sendUrgentSMS(
  toPhone: string,
  userName: string,
  items: UrgentItem[]
): Promise<any> {
  // Create concise SMS message (160 chars max for single SMS)
  const itemCount = items.length;
  const mostUrgent = items.sort(
    (a, b) => a.days_until_expiration - b.days_until_expiration
  )[0];

  let message: string;

  if (itemCount === 1) {
    message = `PermitIQ Alert: Your ${mostUrgent.name} expires in ${mostUrgent.days_until_expiration} day${mostUrgent.days_until_expiration === 1 ? "" : "s"}! (${new Date(mostUrgent.expiration_date).toLocaleDateString()}) Login to take action.`;
  } else {
    message = `PermitIQ Alert: You have ${itemCount} compliance items expiring soon. Most urgent: ${mostUrgent.name} (${mostUrgent.days_until_expiration}d). Login to view all.`;
  }

  // Send via Twilio
  const auth = btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`);

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: toPhone,
        From: TWILIO_PHONE_NUMBER,
        Body: message,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Twilio API error: ${error}`);
  }

  const result = await response.json();

  return {
    sid: result.sid,
    status: result.status,
    timestamp: new Date().toISOString(),
  };
}
