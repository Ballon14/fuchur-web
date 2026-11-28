import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getStripeClient } from "@/lib/stripe";
import { STATIC_PLANS } from "@/lib/plans";
import { provisionServerForOrder } from "@/lib/provision";

const CheckoutSchema = z.object({
  planSlug: z.string().min(1),
  billingCycle: z.enum(["monthly", "yearly"]),
  os: z.string().min(1),
  location: z.string().min(1),
  hostname: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-zA-Z0-9-]+$/, "Hostname may only contain letters, numbers, and hyphens"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const { planSlug, billingCycle, os, location, hostname } = parsed.data;
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized", code: "AUTH_REQUIRED" }, { status: 401 });
    }

    // Look up plan from DB first, fallback to static catalog
    const { data: dbPlan } = await supabase
      .from("plans")
      .select("*")
      .eq("slug", planSlug)
      .maybeSingle();

    const staticPlan = STATIC_PLANS.find((p) => p.slug === planSlug) ?? STATIC_PLANS[2];
    const planName = dbPlan?.name ?? staticPlan.name;
    const vcpu = dbPlan?.vcpu ?? staticPlan.vcpu;
    const ramGb = dbPlan?.ram_gb ?? staticPlan.ram_gb;
    const storageGb = dbPlan?.storage_gb ?? staticPlan.storage_gb;
    const priceMonthly = dbPlan ? Number(dbPlan.price_monthly) : staticPlan.price_monthly;
    const priceYearly = dbPlan?.price_yearly
      ? Number(dbPlan.price_yearly)
      : staticPlan.price_yearly ?? priceMonthly * 10;

    const amount = billingCycle === "yearly" ? priceYearly : priceMonthly;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

    // Create pending order in Supabase
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        plan_id: dbPlan?.id ?? null,
        status: "pending",
        billing_cycle: billingCycle,
        amount,
        currency: "USD",
        os_choice: os,
        location_choice: location,
        hostname,
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: orderErr?.message ?? "Failed to create order" },
        { status: 500 }
      );
    }

    const stripe = getStripeClient();

    // If Stripe is configured, redirect to Stripe Checkout
    if (stripe) {
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer_email: user.email,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `FuchurCloud ${planName} VPS`,
                description: `${vcpu} vCPU · ${ramGb}GB RAM · ${storageGb}GB NVMe · ${location} · ${os}`,
              },
              unit_amount: Math.round(amount * 100),
              recurring: { interval: billingCycle === "yearly" ? "year" : "month" },
            },
            quantity: 1,
          },
        ],
        metadata: {
          orderId: order.id,
          userId: user.id,
          planName,
          vcpu: String(vcpu),
          ramGb: String(ramGb),
          storageGb: String(storageGb),
          hostname,
          os,
          location,
          billingCycle,
          amount: String(amount),
        },
        success_url: `${appUrl}/checkout/success?orderId=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/checkout?plan=${planSlug}&billing=${billingCycle}`,
      });

      await supabase
        .from("orders")
        .update({ stripe_session_id: session.id })
        .eq("id", order.id);

      return NextResponse.json({ url: session.url, mode: "stripe" });
    }

    // Sandbox / instant provisioning mode when Stripe keys are not yet configured
    const server = await provisionServerForOrder({
      supabase,
      userId: user.id,
      userEmail: user.email,
      orderId: order.id,
      planName,
      vcpu,
      ramGb,
      storageGb,
      hostname,
      os,
      location,
      amount,
      billingCycle,
    });

    return NextResponse.json({
      url: `/checkout/success?orderId=${order.id}&serverId=${server.id}&mode=sandbox`,
      mode: "sandbox",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 500 }
    );
  }
}
