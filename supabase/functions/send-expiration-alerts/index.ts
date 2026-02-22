// Email notification Edge Function for PermitIQ Fleet
// Sends expiration alerts via SendGrid for documents and filings

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY")!;
const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL") || "alerts@permitiq.com";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface ExpiringItem {
  id: string;
  type: "filing" | "document";
  name: string;
  expiration_date: string;
  days_until_expiration: number;
  company_id: string;
  company_name: string;
  user_email: string;
  user_name: string;
}

serve(async (req) => {
  try {
    // Verify this is a cron job or authenticated request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response("Unauthorized", { status: 401 });
    }

    console.log("Starting expiration alert check...");

    // Get all filings expiring in 30 days or less
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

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
          profiles (email, full_name)
        )
      `)
      .lte("expiration_date", thirtyDaysFromNow.toISOString().split("T")[0])
      .eq("status", "pending");

    if (filingsError) throw filingsError;

    // Get all documents expiring in 30 days or less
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
          profiles (email, full_name)
        )
      `)
      .lte("expiration_date", thirtyDaysFromNow.toISOString().split("T")[0])
      .not("expiration_date", "is", null);

    if (docsError) throw docsError;

    // Process and group items by user
    const expiringItems: ExpiringItem[] = [];
    const now = new Date();

    // Process filings — profiles are nested under companies
    filings?.forEach((filing: any) => {
      const expirationDate = new Date(filing.expiration_date);
      const daysUntil = Math.ceil(
        (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      const companyName = filing.companies?.name || "Unknown Company";
      const profiles = filing.companies?.profiles || [];

      profiles.forEach((profile: any) => {
        if (!profile.email) return;
        expiringItems.push({
          id: filing.id,
          type: "filing",
          name: filing.filing_type,
          expiration_date: filing.expiration_date,
          days_until_expiration: daysUntil,
          company_id: filing.company_id,
          company_name: companyName,
          user_email: profile.email,
          user_name: profile.full_name || profile.email,
        });
      });
    });

    // Process documents — profiles are nested under companies
    documents?.forEach((doc: any) => {
      const expirationDate = new Date(doc.expiration_date);
      const daysUntil = Math.ceil(
        (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      const companyName = doc.companies?.name || "Unknown Company";
      const profiles = doc.companies?.profiles || [];

      profiles.forEach((profile: any) => {
        if (!profile.email) return;
        expiringItems.push({
          id: doc.id,
          type: "document",
          name: `${doc.file_type} - ${doc.file_name}`,
          expiration_date: doc.expiration_date,
          days_until_expiration: daysUntil,
          company_id: doc.company_id,
          company_name: companyName,
          user_email: profile.email,
          user_name: profile.full_name || profile.email,
        });
      });
    });

    // Group by user email
    const userAlerts = new Map<string, ExpiringItem[]>();
    expiringItems.forEach((item) => {
      const items = userAlerts.get(item.user_email) || [];
      items.push(item);
      userAlerts.set(item.user_email, items);
    });

    console.log(`Found ${expiringItems.length} expiring items for ${userAlerts.size} users`);

    // Send emails
    const emailResults = [];
    for (const [email, items] of userAlerts.entries()) {
      try {
        const result = await sendExpirationEmail(email, items);
        emailResults.push({ email, success: true, result });

        // Create alert records in database
        for (const item of items) {
          await supabase.from("alerts").insert([
            {
              company_id: item.company_id,
              alert_type: "expiration_warning",
              priority: item.days_until_expiration <= 7 ? "high" : "medium",
              message: `${item.name} expires in ${item.days_until_expiration} days`,
              is_read: false,
            },
          ]);
        }
      } catch (error: any) {
        console.error(`Failed to send email to ${email}:`, error);
        emailResults.push({ email, success: false, error: error.message });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        totalItems: expiringItems.length,
        totalUsers: userAlerts.size,
        emailResults,
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in send-expiration-alerts:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

async function sendExpirationEmail(
  toEmail: string,
  items: ExpiringItem[]
): Promise<any> {
  // Categorize items
  const urgent = items.filter((item) => item.days_until_expiration <= 7);
  const warning = items.filter(
    (item) => item.days_until_expiration > 7 && item.days_until_expiration <= 14
  );
  const upcoming = items.filter((item) => item.days_until_expiration > 14);

  // Build email HTML
  const emailHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PermitIQ Fleet - Expiration Alerts</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">PermitIQ Fleet</h1>
    <p style="color: #f0f0f0; margin: 10px 0 0 0;">Compliance Expiration Alerts</p>
  </div>

  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">
      Hello ${items[0].user_name},
    </p>

    <p style="font-size: 14px; margin-bottom: 25px;">
      You have <strong>${items.length}</strong> compliance items expiring soon. Please take action to avoid penalties.
    </p>

    ${
      urgent.length > 0
        ? `
    <div style="background: #fee; border-left: 4px solid #c00; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
      <h2 style="color: #c00; margin: 0 0 10px 0; font-size: 18px;">Urgent (7 days or less)</h2>
      <ul style="margin: 0; padding-left: 20px;">
        ${urgent
          .map(
            (item) => `
        <li style="margin-bottom: 8px;">
          <strong>${item.name}</strong><br>
          <span style="color: #666; font-size: 13px;">
            Expires: ${new Date(item.expiration_date).toLocaleDateString()}
            (${item.days_until_expiration} days)
          </span>
        </li>
        `
          )
          .join("")}
      </ul>
    </div>
    `
        : ""
    }

    ${
      warning.length > 0
        ? `
    <div style="background: #fff3cd; border-left: 4px solid #ff9800; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
      <h2 style="color: #ff9800; margin: 0 0 10px 0; font-size: 18px;">Warning (8-14 days)</h2>
      <ul style="margin: 0; padding-left: 20px;">
        ${warning
          .map(
            (item) => `
        <li style="margin-bottom: 8px;">
          <strong>${item.name}</strong><br>
          <span style="color: #666; font-size: 13px;">
            Expires: ${new Date(item.expiration_date).toLocaleDateString()}
            (${item.days_until_expiration} days)
          </span>
        </li>
        `
          )
          .join("")}
      </ul>
    </div>
    `
        : ""
    }

    ${
      upcoming.length > 0
        ? `
    <div style="background: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px; margin-bottom: 20px; border-radius: 5px;">
      <h2 style="color: #2196f3; margin: 0 0 10px 0; font-size: 18px;">Upcoming (15-30 days)</h2>
      <ul style="margin: 0; padding-left: 20px;">
        ${upcoming
          .map(
            (item) => `
        <li style="margin-bottom: 8px;">
          <strong>${item.name}</strong><br>
          <span style="color: #666; font-size: 13px;">
            Expires: ${new Date(item.expiration_date).toLocaleDateString()}
            (${item.days_until_expiration} days)
          </span>
        </li>
        `
          )
          .join("")}
      </ul>
    </div>
    `
        : ""
    }

    <div style="text-align: center; margin-top: 30px;">
      <a href="${Deno.env.get("NEXT_PUBLIC_APP_URL")}/dashboard/filings"
         style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
        View Dashboard
      </a>
    </div>

    <p style="font-size: 12px; color: #666; margin-top: 30px; text-align: center;">
      You're receiving this email because you have expiring compliance items in PermitIQ Fleet.
      <br>
      To manage your notification settings, visit your
      <a href="${Deno.env.get("NEXT_PUBLIC_APP_URL")}/dashboard/settings" style="color: #667eea;">account settings</a>.
    </p>
  </div>
</body>
</html>
  `;

  const emailText = `
PermitIQ Fleet - Expiration Alerts

Hello ${items[0].user_name},

You have ${items.length} compliance items expiring soon:

${urgent.length > 0 ? `\nURGENT (7 days or less):\n${urgent.map((item) => `- ${item.name} expires ${item.expiration_date} (${item.days_until_expiration} days)`).join("\n")}\n` : ""}
${warning.length > 0 ? `\nWARNING (8-14 days):\n${warning.map((item) => `- ${item.name} expires ${item.expiration_date} (${item.days_until_expiration} days)`).join("\n")}\n` : ""}
${upcoming.length > 0 ? `\nUPCOMING (15-30 days):\n${upcoming.map((item) => `- ${item.name} expires ${item.expiration_date} (${item.days_until_expiration} days)`).join("\n")}\n` : ""}

View your dashboard: ${Deno.env.get("NEXT_PUBLIC_APP_URL")}/dashboard
  `;

  // Send via SendGrid
  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SENDGRID_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: [{ email: toEmail }],
          subject: `${urgent.length > 0 ? "URGENT: " : ""}${items.length} Compliance Items Expiring Soon`,
        },
      ],
      from: {
        email: SENDGRID_FROM_EMAIL,
        name: "PermitIQ Fleet Alerts",
      },
      content: [
        {
          type: "text/plain",
          value: emailText,
        },
        {
          type: "text/html",
          value: emailHTML,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`SendGrid API error: ${error}`);
  }

  return { status: "sent", timestamp: new Date().toISOString() };
}
