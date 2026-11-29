import { createPublicClient } from "@/lib/supabase/server";
import { STATIC_PLANS, type Plan } from "@/lib/plans-data";

export { STATIC_PLANS, type Plan };

export async function getPlans(): Promise<Plan[]> {
  try {
    const supabase = createPublicClient();
    if (!supabase) return STATIC_PLANS;

    const { data, error } = await supabase
      .from("plans")
      .select(
        "id, name, slug, tagline, price_monthly, price_yearly, vcpu, ram_gb, storage_gb, bandwidth_tb, is_featured, badge, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return STATIC_PLANS;
    }

    return data.map((p) => ({
      ...p,
      tagline: p.tagline ?? "",
      price_monthly: Number(p.price_monthly),
      price_yearly: p.price_yearly ? Number(p.price_yearly) : null,
      bandwidth_tb: p.bandwidth_tb ? Number(p.bandwidth_tb) : null,
    }));
  } catch {
    return STATIC_PLANS;
  }
}
