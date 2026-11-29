import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { getMidtransTransactionStatus, isMidtransPaid } from "@/lib/midtrans";
import { provisionServerForOrder } from "@/lib/provision";
import { STATIC_PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const orderId = String(body.orderId ?? "");
    if (!orderId) {
      return NextResponse.json({ error: "orderId diperlukan" }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
    }

    const { data: order } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
    }

    // Check if already provisioned (e.g. via webhook)
    const { data: existingServer } = await supabase
      .from("servers")
      .select("id")
      .eq("order_id", order.id)
      .maybeSingle();

    if (existingServer) {
      return NextResponse.json({ status: "paid", serverId: existingServer.id });
    }

    const tx = await getMidtransTransactionStatus(order.id);
    if (isMidtransPaid(tx.transaction_status, tx.fraud_status)) {
      const user = await currentUser();
      const userEmail = user?.primaryEmailAddress?.emailAddress ?? null;

      let planName = "Pro";
      let vcpu = 4;
      let ramGb = 8;
      let storageGb = 160;

      if (order.plan_id) {
        const { data: plan } = await supabase
          .from("plans")
          .select("name, vcpu, ram_gb, storage_gb")
          .eq("id", order.plan_id)
          .maybeSingle();
        if (plan) {
          planName = plan.name;
          vcpu = plan.vcpu;
          ramGb = plan.ram_gb;
          storageGb = plan.storage_gb;
        }
      } else {
        const fallback = STATIC_PLANS[2];
        planName = fallback.name;
        vcpu = fallback.vcpu;
        ramGb = fallback.ram_gb;
        storageGb = fallback.storage_gb;
      }

      const server = await provisionServerForOrder({
        supabase,
        userId,
        userEmail,
        orderId: order.id,
        planName,
        vcpu,
        ramGb,
        storageGb,
        hostname: order.hostname ?? `fuchur-${order.id.slice(0, 6)}`,
        os: order.os_choice ?? "Ubuntu 24.04 LTS",
        location: order.location_choice ?? "Purworejo (ID-PWR1)",
        amount: Number(order.amount),
        billingCycle: order.billing_cycle,
        stripeInvoiceId: tx.transaction_id ? `midtrans:${tx.transaction_id}` : null,
      });

      return NextResponse.json({
        status: "paid",
        serverId: server.id,
        paymentType: tx.payment_type ?? null,
      });
    }

    return NextResponse.json({
      status: tx.transaction_status,
      paymentType: tx.payment_type ?? null,
    });
  } catch (err) {
    console.error("[Midtrans Verify Error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal verifikasi pembayaran Midtrans" },
      { status: 500 }
    );
  }
}
