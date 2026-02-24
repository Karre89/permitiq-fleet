import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, PLAN_TIER_MAP } from "@/lib/stripe";

// Supabase admin client (uses service role key to bypass RLS)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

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
          const tier = PLAN_TIER_MAP[priceId] || "owner_operator";

          await supabase
            .from("companies")
            .update({
              subscription_tier: tier,
              subscription_status: "active",
              stripe_customer_id: session.customer as string,
            })
            .eq("id", companyId);

          console.log(`Company ${companyId} subscribed to ${tier}`);
        } else if (companyId && session.metadata?.type === "file_for_me") {
          // One-time File-for-Me payment completed
          await supabase.from("filing_requests").insert([{
            company_id: companyId,
            filing_id: session.metadata.filing_id || null,
            filing_type: session.metadata.filing_type || "general",
            expiration_date: session.metadata.expiration_date || null,
            status: "pending",
            price_cents: 15000,
            stripe_payment_intent_id: session.payment_intent as string,
            notes: `Paid via Stripe. Session: ${session.id}`,
          }]);
          console.log(`File-for-Me payment completed for company ${companyId}`);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object;
        const companyId = subscription.metadata?.company_id;
        if (companyId) {
          const priceId = subscription.items.data[0]?.price.id || "";
          const tier = PLAN_TIER_MAP[priceId] || "owner_operator";
          const status = subscription.status === "active" || subscription.status === "trialing"
            ? "active"
            : subscription.status;

          await supabase
            .from("companies")
            .update({
              subscription_tier: tier,
              subscription_status: status,
            })
            .eq("id", companyId);

          console.log(`Company ${companyId} subscription updated: ${tier} (${status})`);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const companyId = subscription.metadata?.company_id;
        if (companyId) {
          await supabase
            .from("companies")
            .update({
              subscription_tier: "free",
              subscription_status: "cancelled",
            })
            .eq("id", companyId);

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
          await supabase
            .from("companies")
            .update({ subscription_status: "past_due" })
            .eq("id", company.id);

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
