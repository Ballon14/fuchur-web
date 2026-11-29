import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { isMidtransPaid, verifyMidtransSignature } from "@/lib/midtrans";
import { provisionServerForOrder } from "@/lib/provision";
import { STATIC_PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderId = String(body.order_id ?? "");
    const statusCode = String(body.status_code ?? "");
    const grossAmount = String(body.gross_amount ?? "");
    const signatureKey = String(body.signature_key ?? "");
    const transactionStatus = String(body.transaction_status ?? "");
    const fraudStatus = body.fraud_status ? String(body.fraud_status) : undefined;
    const transactionId = body.transaction_id ? String(body.transaction_id) : null;

    if (!orderId || !signatureKey) {
      return NextResponse.json({ error: "Invalid notification payload" }, { status: 400 });
    }

    const valid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid Midtrans signature" }, { status: 403 });
    }

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase admin client not configured" }, { status: 500 });
    }

    const { data: order } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (isMidtransPaid(transactionStatus, fraudStatus) && order.user_id) {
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

      await provisionServerForOrder({
        supabase,
        userId: order.user_id,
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
        stripeInvoiceId: transactionId ? `midtrans:${transactionId}` : null,
      });
    } else if (["deny", "cancel", "expire"].includes(transactionStatus)) {
      await supabase.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Midtrans Webhook Error]", err);
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }
}
