import { NextResponse } from "next/server";
import { z } from "zod";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { STATIC_PLANS } from "@/lib/plans";
import { createMidtransSnapTransaction, getMidtransServerKey } from "@/lib/midtrans";

const CheckoutSchema = z.object({
  planSlug: z.string().min(1),
  billingCycle: z.enum(["monthly", "yearly"]),
  os: z.string().min(1),
  location: z.string().min(1),
  hostname: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-zA-Z0-9-]+$/, "Hostname hanya boleh huruf, angka, dan tanda hubung"),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized", code: "AUTH_REQUIRED" }, { status: 401 });
    }

    if (!getMidtransServerKey()) {
      return NextResponse.json(
        { error: "MIDTRANS_SERVER_KEY belum dikonfigurasi di .env" },
        { status: 500 }
      );
    }

    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress ?? null;
    const customerName =
      user?.fullName || user?.firstName || userEmail?.split("@")[0] || "FuchurCloud Customer";

    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload checkout tidak valid" },
        { status: 400 }
      );
    }

    const { planSlug, billingCycle, os, location, hostname } = parsed.data;
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 500 });
    }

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

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        plan_id: dbPlan?.id ?? null,
        status: "pending",
        billing_cycle: billingCycle,
        amount,
        currency: "IDR",
        os_choice: os,
        location_choice: location,
        hostname,
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      const msg =
        orderErr?.code === "22P02"
          ? "Database Supabase belum dimigrasi untuk Clerk ID (kolom user_id masih UUID). Jalankan supabase/ALL_IN_ONE_MIGRATION.sql di Supabase SQL Editor."
          : orderErr?.message ?? "Gagal membuat order";
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    let snap;
    try {
      snap = await createMidtransSnapTransaction({
        orderId: order.id,
        amount,
        planName: `FuchurCloud ${planName} VPS (${billingCycle})`,
        description: `${vcpu} vCPU · ${ramGb}GB RAM · ${storageGb}GB NVMe · ${location} · ${os}`,
        customerName,
        customerEmail: userEmail,
        finishUrl: `${appUrl}/checkout/success?orderId=${order.id}&gateway=midtrans`,
      });
    } catch (snapErr) {
      await supabase.from("orders").delete().eq("id", order.id);
      throw snapErr;
    }

    await supabase
      .from("orders")
      .update({ stripe_session_id: `midtrans:${snap.token}` })
      .eq("id", order.id);

    return NextResponse.json({
      url: snap.redirect_url,
      token: snap.token,
      orderId: order.id,
      gateway: "midtrans",
    });
  } catch (err) {
    console.error("[Midtrans Checkout Error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Midtrans checkout failed" },
      { status: 500 }
    );
  }
}
