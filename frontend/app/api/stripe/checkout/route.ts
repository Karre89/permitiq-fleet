import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, retrievePriceWithTiers } from "@/lib/stripe";
import { selectSubscriptionPrice, verifySubscriptionPrice } from "@/lib/billing";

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

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Plan, billing interval, price ID, and quantity (= truck count, min 1).
  // Free never reaches Stripe; a missing price env var is an error.
  const selection = selectSubscriptionPrice({
    plan: body?.plan,
    billing: body?.billing,
    truckCount: body?.truckCount,
  });
  if (!selection.ok) {
    if (selection.status >= 500) {
      console.error(`Checkout not configured: ${body?.plan} ${body?.billing}`);
    }
    return NextResponse.json({ error: selection.error }, { status: selection.status });
  }
  const { priceId, quantity } = selection;

  // Refuse to charge if the Stripe price does not match lib/plans.ts (for
  // example an env var still pointing at an old per-truck price).
  try {
    const price = await retrievePriceWithTiers(priceId);
    const mismatch = verifySubscriptionPrice(price, selection.plan, selection.billing);
    if (mismatch) {
      console.error(`Stripe price ${priceId} (${selection.plan} ${selection.billing}) does not match plans.ts: ${mismatch}`);
      return NextResponse.json(
        { error: "Checkout for this plan is not set up correctly yet. Nothing was charged. Contact support." },
        { status: 503 },
      );
    }
  } catch (error: any) {
    console.error(`Stripe price ${priceId} lookup failed:`, error?.message || error);
    return NextResponse.json(
      { error: "Checkout for this plan is not set up correctly yet. Nothing was charged. Contact support." },
      { status: 503 },
    );
  }

  try {
    // Get or create company info for Stripe
    const { data: profile } = await supabase
      .from("profiles")
      .select("company_id, email, full_name")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return NextResponse.json(
        { error: "Please set up your company profile first" },
        { status: 400 }
      );
    }

    // Check if company already has a Stripe customer
    const { data: company } = await supabase
      .from("companies")
      .select("stripe_customer_id, name, email")
      .eq("id", profile.company_id)
      .single();

    let customerId = company?.stripe_customer_id;

    // Create Stripe customer if needed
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

      // Save Stripe customer ID to company
      await supabase
        .from("companies")
        .update({ stripe_customer_id: customerId })
        .eq("id", profile.company_id);
    }

    // Create Stripe checkout session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://permitiqfleet.com";
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity }],
      success_url: `${appUrl}/dashboard?billing=success`,
      cancel_url: `${appUrl}/pricing?billing=cancelled`,
      subscription_data: {
        trial_period_days: 14,
        metadata: {
          company_id: profile.company_id,
        },
      },
      metadata: {
        company_id: profile.company_id,
        plan: selection.plan,
        billing: selection.billing,
        trucks: String(quantity),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe checkout error:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
