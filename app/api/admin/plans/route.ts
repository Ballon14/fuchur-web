import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const AdminPlanCreateSchema = z.object({
  name: z.string().min(2).max(60),
  slug: z.string().min(2).max(60).regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  tagline: z.string().max(120).optional().default(""),
  price_monthly: z.number().positive(),
  price_yearly: z.number().positive().nullable().optional(),
  vcpu: z.number().int().positive(),
  ram_gb: z.number().positive(),
  storage_gb: z.number().positive(),
  bandwidth_tb: z.number().positive().nullable().optional(),
  badge: z.string().max(24).nullable().optional(),
  is_active: z.boolean().optional().default(true),
  is_featured: z.boolean().optional().default(false),
  sort_order: z.number().int().optional().default(99),
});

export async function POST(req: Request) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured — SUPABASE_SERVICE_ROLE_KEY diperlukan" }, { status: 500 });
  }

  const body = await req.json();
  const parsed = AdminPlanCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Check slug uniqueness
  const { data: existing } = await supabase
    .from("plans")
    .select("id")
    .eq("slug", parsed.data.slug)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: `Slug '${parsed.data.slug}' sudah digunakan oleh paket lain.` },
      { status: 409 }
    );
  }

  const { data: plan, error } = await supabase
    .from("plans")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      tagline: parsed.data.tagline ?? "",
      price_monthly: parsed.data.price_monthly,
      price_yearly: parsed.data.price_yearly ?? null,
      vcpu: parsed.data.vcpu,
      ram_gb: parsed.data.ram_gb,
      storage_gb: parsed.data.storage_gb,
      bandwidth_tb: parsed.data.bandwidth_tb ?? null,
      badge: parsed.data.badge ?? null,
      is_active: parsed.data.is_active ?? true,
      is_featured: parsed.data.is_featured ?? false,
      sort_order: parsed.data.sort_order ?? 99,
      currency: "IDR",
    })
    .select("*")
    .single();

  if (error || !plan) {
    return NextResponse.json({ error: error?.message ?? "Gagal membuat paket" }, { status: 400 });
  }

  return NextResponse.json({ plan }, { status: 201 });
}
