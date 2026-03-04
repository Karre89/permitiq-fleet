import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, PRICE_IDS, FLAT_RATE_TIERS } from "@/lib/stripe";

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

  const body = await req.json();
  const { plan, billing, truckCount } = body;

  // Validate plan and billing cycle
  const priceKey = `${plan}_${billing}` as keyof typeof PRICE_IDS;
  const priceId = PRICE_IDS[priceKey];

  if (!priceId) {
    return NextResponse.json(
      { error: "Invalid plan or billing cycle" },
      { status: 400 }
    );
  }

  // Per-truck tiers require a truck count
  const isFlat = FLAT_RATE_TIERS.includes(plan);
  const quantity = isFlat ? 1 : (truckCount || 1);

  if (!isFlat && (!truckCount || truckCount < 1)) {
    return NextResponse.json(
      { error: "Truck count is required for fleet plans" },
      { status: 400 }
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
