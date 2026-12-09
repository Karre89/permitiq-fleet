import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, PLAN_TIER_MAP } from "@/lib/stripe";
import { fileForMePrice } from "@/lib/plans";

// Unknown price IDs (old Starter prices, test prices) map to "free".
// lib/plans.ts resolveTier reads "free", "starter", and legacy values as
// Free tracking, so nobody loses access.
function tierForPrice(priceId: string): string {
  const tier = PLAN_TIER_MAP[priceId];
  if (!tier) console.warn(`Stripe price ${priceId} is not a known plan price; recording tier "free"`);
  return tier || "free";
}

// Supabase admin client (service role key, bypasses RLS). Created per request,
// not at module load, so `next build` does not need the secret to collect page data.
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase admin credentials are not configured");
  }
  return createClient(url, key);
}

// Throw on a failed write so the handler returns 500 and Stripe retries the
// event, instead of acknowledging it and silently dropping the update.
function assertOk(result: { error: { message: string } | null }, what: string) {
  if (result.error) {
    throw new Error(`${what} failed: ${result.error.message}`);
  }
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const companyId = session.metadata?.company_id;
        if (companyId && session.subscription) {
          // Fetch the subscription to get price ID
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string,
          );
          const priceId = subscription.items.data[0]?.price.id || "";
          const tier = tierForPrice(priceId);

          assertOk(
            await supabase
              .from("companies")
              .update({
                subscription_tier: tier,
                subscription_status: "active",
                stripe_customer_id: session.customer as string,
              })
              .eq("id", companyId),
            "companies update",
          );

          console.log(`Company ${companyId} subscribed to ${tier}`);
        } else if (companyId && session.metadata?.type === "file_for_me") {
          // One-time File-for-Me payment completed
          assertOk(
            await supabase.from("filing_requests").insert([{
              company_id: companyId,
              filing_id: session.metadata.filing_id || null,
              filing_type: session.metadata.filing_type || "general",
              expiration_date: session.metadata.expiration_date || null,
              status: "pending",
              // What Stripe actually collected; plans.ts price as a fallback.
              price_cents: session.amount_total ?? fileForMePrice * 100,
              stripe_payment_intent_id: session.payment_intent as string,
              notes: `Paid via Stripe. Session: ${session.id}`,
            }]),
            "filing_requests insert",
          );
          console.log(`File-for-Me payment completed for company ${companyId}`);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object;
        const companyId = subscription.metadata?.company_id;
        if (companyId) {
          const priceId = subscription.items.data[0]?.price.id || "";
          const tier = tierForPrice(priceId);
          const status = subscription.status === "active" || subscription.status === "trialing"
            ? "active"
            : subscription.status;

          assertOk(
            await supabase
              .from("companies")
              .update({
                subscription_tier: tier,
                subscription_status: status,
              })
              .eq("id", companyId),
            "companies update",
          );

          console.log(`Company ${companyId} subscription updated: ${tier} (${status})`);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const companyId = subscription.metadata?.company_id;
        if (companyId) {
          assertOk(
            await supabase
              .from("companies")
              .update({
                subscription_tier: "free",
                subscription_status: "cancelled",
              })
              .eq("id", companyId),
            "companies update",
          );

          console.log(`Company ${companyId} subscription cancelled`);
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object;
        const customerId = invoice.customer as string;

        // Find company by Stripe customer ID
        const { data: company } = await supabase
          .from("companies")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single();

        if (company) {
          assertOk(
            await supabase
              .from("companies")
              .update({ subscription_status: "past_due" })
              .eq("id", company.id),
            "companies update",
          );

          console.log(`Company ${company.id} payment failed`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
