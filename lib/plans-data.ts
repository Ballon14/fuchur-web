export interface Plan {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  price_monthly: number;
  price_yearly: number | null;
  vcpu: number;
  ram_gb: number;
  storage_gb: number;
  bandwidth_tb: number | null;
  is_featured: boolean;
  badge: string | null;
  sort_order: number;
}

export const STATIC_PLANS: Plan[] = [
  {
    id: "1",
    name: "Starter",
    slug: "vps-starter",
    tagline: "Perfect for getting started",
    price_monthly: 99000,
    price_yearly: 948000,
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
    price_monthly: 189000,
    price_yearly: 1812000,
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
    price_monthly: 349000,
    price_yearly: 3348000,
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
    price_monthly: 699000,
    price_yearly: 6708000,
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
    price_monthly: 1399000,
    price_yearly: 13428000,
    vcpu: 16,
    ram_gb: 32,
    storage_gb: 640,
    bandwidth_tb: 16,
    is_featured: false,
    badge: null,
    sort_order: 5,
  },
];
