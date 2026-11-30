import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { getResendClient } from "@/lib/resend";
import { OrderConfirmEmail } from "@/emails/OrderConfirmEmail";
import { formatPrice } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { isProxmoxConfigured, startProxmoxCloneAsync } from "@/lib/proxmox";

export interface ProvisionParams {
  supabase: SupabaseClient<Database>;
  userId: string;
  userEmail?: string | null;
  orderId: string;
  planName: string;
  vcpu: number;
  ramGb: number;
  storageGb: number;
  hostname: string;
  os: string;
  location: string;
  amount: number;
  billingCycle: "monthly" | "yearly";
  stripeInvoiceId?: string | null;
}

function generateMockIp(): string {
  const octet2 = Math.floor(Math.random() * 200) + 20;
  const octet3 = Math.floor(Math.random() * 240) + 10;
  const octet4 = Math.floor(Math.random() * 240) + 10;
  return `103.${octet2}.${octet3}.${octet4}`;
}

export async function provisionServerForOrder(params: ProvisionParams) {
  const {
    supabase,
    userId,
    userEmail,
    orderId,
    planName,
    vcpu,
    ramGb,
    storageGb,
    hostname,
    os,
    location,
    amount,
    billingCycle,
    stripeInvoiceId,
  } = params;

  const ipAddress = generateMockIp();
  const now = new Date().toISOString();

  // Check if server already exists for this order (idempotent webhook handling)
  const { data: existingServer } = await supabase
    .from("servers")
    .select("id, ip_address")
    .eq("order_id", orderId)
    .maybeSingle();

  if (existingServer) {
    return existingServer;
  }

  let datacenterLabel = location;
  let initialStatus: "running" | "provisioning" = "running";
  if (isProxmoxConfigured()) {
    const pve = await startProxmoxCloneAsync({ hostname });
    datacenterLabel = `${location} [${pve.node}:${pve.vmid}]`;
    initialStatus = "provisioning";
  }

  // Create VPS server record
  const { data: server, error: serverErr } = await supabase
    .from("servers")
    .insert({
      order_id: orderId,
      user_id: userId,
      hostname,
      ip_address: ipAddress,
      status: initialStatus,
      os,
      location,
      datacenter: datacenterLabel,
      vcpu,
      ram_gb: ramGb,
      storage_gb: storageGb,
      provisioned_at: now,
    })
    .select("id, ip_address")
    .single();

  if (serverErr || !server) {
    throw new Error(serverErr?.message ?? "Failed to create server record");
  }

  // Mark order active
  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + (billingCycle === "yearly" ? 12 : 1));

  await supabase
    .from("orders")
    .update({
      status: "active",
      current_period_start: now,
      current_period_end: periodEnd.toISOString(),
    })
    .eq("id", orderId);

  // Create invoice record
  const invoiceNumber = `INV-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  await supabase.from("invoices").insert({
    order_id: orderId,
    user_id: userId,
    invoice_number: invoiceNumber,
    amount,
    currency: "IDR",
    status: "paid",
    stripe_invoice_id: stripeInvoiceId ?? null,
    issued_at: now,
    paid_at: now,
  });

  // Seed initial telemetry points so live charts render immediately
  const metricPoints = Array.from({ length: 12 }, (_, idx) => {
    const recordedAt = new Date(Date.now() - (11 - idx) * 60_000).toISOString();
    return {
      server_id: server.id,
      recorded_at: recordedAt,
      cpu_percent: Number((18 + Math.random() * 24).toFixed(2)),
      ram_percent: Number((32 + Math.random() * 18).toFixed(2)),
      disk_percent: Number((14 + Math.random() * 6).toFixed(2)),
      bandwidth_in: Math.floor(120_000 + Math.random() * 450_000),
      bandwidth_out: Math.floor(90_000 + Math.random() * 320_000),
    };
  });
  await supabase.from("server_metrics").insert(metricPoints);

  // Create welcome/provisioning notification
  await createNotification({
    supabase,
    userId,
    title: `VPS ${hostname} aktif`,
    message: `Paket ${planName} (${ipAddress}) di ${location} siap digunakan.`,
    type: "success",
    link: `/dashboard/servers/${server.id}`,
  });

  // Send confirmation email if Resend is configured
  const resend = getResendClient();
  if (resend && userEmail) {
    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || "noreply@fuchurcloud.com",
        to: userEmail,
        subject: `FuchurCloud: ${hostname} is now live`,
        react: OrderConfirmEmail({
          planName,
          hostname,
          os,
          location,
          amount: formatPrice(amount),
          billingCycle,
          ipAddress,
        }),
      });
    } catch {
      // Non-blocking email failure
    }
  }

  return server;
}
