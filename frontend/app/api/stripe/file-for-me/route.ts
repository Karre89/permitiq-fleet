import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, retrievePriceWithTiers } from "@/lib/stripe";
import { selectOneTimePrice, verifyOneTimePrice } from "@/lib/billing";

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

  const selection = selectOneTimePrice("file_for_me");
  if (!selection.ok) {
    console.error("File-for-Me checkout not configured: STRIPE_PRICE_FILE_FOR_ME is unset");
    return NextResponse.json({ error: selection.error }, { status: selection.status });
  }

  // Refuse to charge if the Stripe price is not the lib/plans.ts amount
  // (for example an env var still pointing at the old $150 price).
  try {
    const price = await retrievePriceWithTiers(selection.priceId);
    const mismatch = verifyOneTimePrice(price, selection.expectedAmountCents);
    if (mismatch) {
      console.error(`File-for-Me price ${selection.priceId} does not match plans.ts: ${mismatch}`);
      return NextResponse.json(
        { error: "File-For-Me checkout is not set up correctly yet. Nothing was charged. Contact support." },
        { status: 503 },
      );
    }
  } catch (error: any) {
    console.error(`File-for-Me price lookup failed:`, error?.message || error);
    return NextResponse.json(
      { error: "File-For-Me checkout is not set up correctly yet. Nothing was charged. Contact support." },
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
      line_items: [{ price: selection.priceId, quantity: 1 }],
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
