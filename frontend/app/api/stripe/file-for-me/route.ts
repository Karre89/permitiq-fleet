import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, FILE_FOR_ME_PRICE_ID } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  // Auth check
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!FILE_FOR_ME_PRICE_ID) {
    return NextResponse.json(
      { error: "File-for-Me service is not configured yet" },
      { status: 503 },
    );
  }

  const body = await req.json();
  const { filing_id, filing_type, expiration_date } = body;

  if (!filing_type) {
    return NextResponse.json(
      { error: "Filing type is required" },
      { status: 400 },
    );
  }

  try {
    // Get company info
    const { data: profile } = await supabase
      .from("profiles")
      .select("company_id, email, full_name")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return NextResponse.json(
        { error: "Please set up your company profile first" },
        { status: 400 },
      );
    }

    // Get or create Stripe customer
    const { data: company } = await supabase
      .from("companies")
      .select("stripe_customer_id, name, email")
      .eq("id", profile.company_id)
      .single();

    let customerId = company?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: company?.email || profile.email,
        name: company?.name || profile.full_name,
        metadata: {
          company_id: profile.company_id,
          supabase_user_id: user.id,
        },
      });
      customerId = customer.id;

      await supabase
        .from("companies")
        .update({ stripe_customer_id: customerId })
        .eq("id", profile.company_id);
    }

    // Create one-time payment checkout session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://permitiqfleet.com";
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [{ price: FILE_FOR_ME_PRICE_ID, quantity: 1 }],
      success_url: `${appUrl}/dashboard/filings?file_for_me=success`,
      cancel_url: `${appUrl}/dashboard/filings?file_for_me=cancelled`,
      metadata: {
        company_id: profile.company_id,
        filing_id: filing_id || "",
        filing_type,
        expiration_date: expiration_date || "",
        type: "file_for_me",
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("File-for-Me checkout error:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to create checkout session" },
      { status: 500 },
    );
  }
}
