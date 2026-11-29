import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";

const AdminOrderPatchSchema = z.object({
  status: z.enum(["pending", "processing", "active", "suspended", "cancelled", "refunded"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = AdminOrderPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: order, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !order) {
    return NextResponse.json({ error: error?.message ?? "Order update failed" }, { status: 400 });
  }

  if (order.user_id) {
    await createNotification({
      supabase,
      userId: order.user_id,
      title: `Status Order ${order.hostname ?? "VPS"} Diperbarui`,
      message: `Admin mengubah status order menjadi '${order.status}'.`,
      type: order.status === "active" ? "success" : "billing",
      link: "/dashboard/billing",
    });
  }

  return NextResponse.json({ order });
}
