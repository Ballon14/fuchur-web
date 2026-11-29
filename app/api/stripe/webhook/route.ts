import Stripe from "stripe";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getStripeClient } from "@/lib/stripe";
import { provisionServerForOrder } from "@/lib/provision";

export async function POST(req: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured" },
      { status: 503 }
    );
  }

  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid webhook signature" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase admin client not configured" }, { status: 500 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const meta = session.metadata ?? {};
      const orderId = meta.orderId;

      if (orderId && meta.userId) {
        await supabase
          .from("orders")
          .update({
            status: "processing",
            stripe_session_id: session.id,
            stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
            stripe_subscription_id:
              typeof session.subscription === "string" ? session.subscription : null,
          })
          .eq("id", orderId);

        await provisionServerForOrder({
          supabase,
          userId: meta.userId,
          userEmail: session.customer_details?.email,
          orderId,
          planName: meta.planName || "Pro",
          vcpu: Number(meta.vcpu || 4),
          ramGb: Number(meta.ramGb || 8),
          storageGb: Number(meta.storageGb || 160),
          hostname: meta.hostname || "fuchur-vps",
          os: meta.os || "Ubuntu 24.04 LTS",
          location: meta.location || "Singapore",
          amount: Number(meta.amount || 349000),
          billingCycle: meta.billingCycle === "yearly" ? "yearly" : "monthly",
          stripeInvoiceId: typeof session.invoice === "string" ? session.invoice : null,
        });
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await supabase
        .from("orders")
        .update({ status: "suspended" })
        .eq("stripe_subscription_id", subscription.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
