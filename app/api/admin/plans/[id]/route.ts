import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const AdminPlanPatchSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  price_monthly: z.number().positive().optional(),
  price_yearly: z.number().positive().nullable().optional(),
  vcpu: z.number().int().positive().optional(),
  ram_gb: z.number().positive().optional(),
  storage_gb: z.number().positive().optional(),
  bandwidth_tb: z.number().positive().nullable().optional(),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  badge: z.string().max(24).nullable().optional(),
  tagline: z.string().max(120).optional(),
  sort_order: z.number().int().optional(),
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
  const parsed = AdminPlanPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan update payload" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: plan, error } = await supabase
    .from("plans")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !plan) {
    return NextResponse.json({ error: error?.message ?? "Plan update failed" }, { status: 400 });
  }

  return NextResponse.json({ plan });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { error } = await supabase.from("plans").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
