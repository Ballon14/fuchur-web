import { createPublicClient } from "@/lib/supabase/server";
import type { Plan } from "@/components/marketing/PricingCards";

export const STATIC_PLANS: Plan[] = [
  {
    id: "1",
    name: "Starter",
    slug: "vps-starter",
    tagline: "Perfect for getting started",
    price_monthly: 6.99,
    price_yearly: 69.99,
    vcpu: 1,
    ram_gb: 2,
    storage_gb: 40,
    bandwidth_tb: 1,
    is_featured: false,
    badge: null,
    sort_order: 1,
  },
  {
    id: "2",
    name: "Essential",
    slug: "vps-essential",
    tagline: "For growing projects & APIs",
    price_monthly: 12.99,
    price_yearly: 129.99,
    vcpu: 2,
    ram_gb: 4,
    storage_gb: 80,
    bandwidth_tb: 2,
    is_featured: false,
    badge: null,
    sort_order: 2,
  },
  {
    id: "3",
    name: "Pro",
    slug: "vps-pro",
    tagline: "High-performance for pros & SaaS",
    price_monthly: 24.99,
    price_yearly: 249.99,
    vcpu: 4,
    ram_gb: 8,
    storage_gb: 160,
    bandwidth_tb: 4,
    is_featured: true,
    badge: "POPULAR",
    sort_order: 3,
  },
  {
    id: "4",
    name: "Business",
    slug: "vps-business",
    tagline: "Scale without limits",
    price_monthly: 49.99,
    price_yearly: 499.99,
    vcpu: 8,
    ram_gb: 16,
    storage_gb: 320,
    bandwidth_tb: 8,
    is_featured: false,
    badge: "BEST VALUE",
    sort_order: 4,
  },
  {
    id: "5",
    name: "Elite",
    slug: "vps-elite",
    tagline: "Maximum raw dedicated power",
    price_monthly: 99.99,
    price_yearly: 999.99,
    vcpu: 16,
    ram_gb: 32,
    storage_gb: 640,
    bandwidth_tb: 16,
    is_featured: false,
    badge: null,
    sort_order: 5,
  },
];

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
