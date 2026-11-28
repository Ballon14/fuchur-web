"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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

const PLAN_FEATURES: Record<string, string[]> = {
  "vps-starter": [
    "1 vCPU core",
    "2 GB RAM",
    "40 GB NVMe SSD",
    "1 TB Bandwidth",
    "DDoS Protection",
    "Linux OS only",
    "Community support",
  ],
  "vps-essential": [
    "2 vCPU cores",
    "4 GB RAM",
    "80 GB NVMe SSD",
    "2 TB Bandwidth",
    "DDoS Protection",
    "Linux & Windows",
    "24/7 ticket support",
  ],
  "vps-pro": [
    "4 vCPU cores",
    "8 GB RAM",
    "160 GB NVMe SSD",
    "4 TB Bandwidth",
    "DDoS Protection",
    "Linux & Windows",
    "Priority support",
    "Weekly backups",
    "Custom firewall",
  ],
  "vps-business": [
    "8 vCPU cores",
    "16 GB RAM",
    "320 GB NVMe SSD",
    "8 TB Bandwidth",
    "Advanced DDoS",
    "Linux & Windows",
    "24/7 priority support",
    "Daily backups",
    "Custom firewall",
    "Dedicated IP",
  ],
  "vps-elite": [
    "16 vCPU cores",
    "32 GB RAM",
    "640 GB NVMe SSD",
    "16 TB Bandwidth",
    "Advanced DDoS",
    "Linux & Windows",
    "Dedicated support team",
    "Hourly backups",
    "Custom firewall",
    "2x Dedicated IPs",
    "SLA guarantee",
  ],
};

// Static fallback plans (populated from Supabase in production)
const STATIC_PLANS: Plan[] = [
  { id: "1", name: "Starter", slug: "vps-starter", tagline: "Perfect for getting started", price_monthly: 6.99, price_yearly: 69.99, vcpu: 1, ram_gb: 2, storage_gb: 40, bandwidth_tb: 1, is_featured: false, badge: null, sort_order: 1 },
  { id: "2", name: "Essential", slug: "vps-essential", tagline: "For growing projects", price_monthly: 12.99, price_yearly: 129.99, vcpu: 2, ram_gb: 4, storage_gb: 80, bandwidth_tb: 2, is_featured: false, badge: null, sort_order: 2 },
  { id: "3", name: "Pro", slug: "vps-pro", tagline: "High-performance for pros", price_monthly: 24.99, price_yearly: 249.99, vcpu: 4, ram_gb: 8, storage_gb: 160, bandwidth_tb: 4, is_featured: true, badge: "POPULAR", sort_order: 3 },
  { id: "4", name: "Business", slug: "vps-business", tagline: "Scale without limits", price_monthly: 49.99, price_yearly: 499.99, vcpu: 8, ram_gb: 16, storage_gb: 320, bandwidth_tb: 8, is_featured: false, badge: "BEST VALUE", sort_order: 4 },
  { id: "5", name: "Elite", slug: "vps-elite", tagline: "Maximum raw power", price_monthly: 99.99, price_yearly: 999.99, vcpu: 16, ram_gb: 32, storage_gb: 640, bandwidth_tb: 16, is_featured: false, badge: null, sort_order: 5 },
];

export function PricingCards({ plans = STATIC_PLANS }: { plans?: Plan[] }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section id="pricing" className="py-24 px-4 relative">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">
              Pricing
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5">
              Simple, transparent{" "}
              <span className="text-gradient">pricing</span>
            </h2>
            <p className="text-zinc-400 text-lg mb-8">
              Choose the plan that fits your needs. Upgrade or downgrade anytime.
            </p>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-4 glass rounded-full px-6 py-3 border border-white/[0.08]">
              <button
                onClick={() => setBilling("monthly")}
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  billing === "monthly" ? "text-white" : "text-zinc-500"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling(billing === "monthly" ? "yearly" : "monthly")}
                className="relative w-12 h-6 rounded-full bg-indigo-600 transition-colors cursor-pointer"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 ${
                    billing === "yearly" ? "translate-x-6" : ""
                  }`}
                />
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer ${
                  billing === "yearly" ? "text-white" : "text-zinc-500"
                }`}
              >
                Yearly
                <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                  -20%
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {plans.map((plan, i) => {
            const price =
              billing === "yearly" && plan.price_yearly
                ? plan.price_yearly / 12
                : plan.price_monthly;
            const features = PLAN_FEATURES[plan.slug] ?? [];

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                whileHover={{
                  y: plan.is_featured ? -6 : -4,
                  boxShadow: plan.is_featured
                    ? "0 0 60px rgba(99,102,241,0.4)"
                    : "0 0 30px rgba(99,102,241,0.15)",
                }}
                className={`relative rounded-2xl p-6 border flex flex-col transition-all duration-300 ${
                  plan.is_featured
                    ? "bg-gradient-to-b from-indigo-900/30 to-violet-900/20 border-indigo-500/40 shadow-[0_0_40px_rgba(99,102,241,0.25)]"
                    : "glass border-white/[0.08] hover:border-indigo-500/20"
                }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[10px] font-bold px-3 py-1 rounded-full tracking-widest shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Plan name */}
                <div className="mb-5">
                  <h3 className="text-white font-bold text-lg mb-1">{plan.name}</h3>
                  <p className="text-zinc-500 text-xs">{plan.tagline}</p>
                </div>

                {/* Price */}
                <div className="mb-5">
                  <div className="flex items-end gap-1">
                    <span className="text-zinc-400 text-sm">$</span>
                    <span className="text-4xl font-bold text-white">
                      {price.toFixed(2)}
                    </span>
                    <span className="text-zinc-500 text-sm mb-1">/mo</span>
                  </div>
                  {billing === "yearly" && (
                    <p className="text-xs text-emerald-400 mt-1">
                      Billed ${plan.price_yearly}/year
                    </p>
                  )}
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-2 mb-5 p-3 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                  {[
                    { label: "vCPU", value: `${plan.vcpu} Core${plan.vcpu > 1 ? "s" : ""}` },
                    { label: "RAM", value: `${plan.ram_gb} GB` },
                    { label: "Storage", value: `${plan.storage_gb} GB` },
                    { label: "BW", value: plan.bandwidth_tb ? `${plan.bandwidth_tb} TB` : "∞" },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-[10px] text-zinc-600 uppercase tracking-wide">{label}</p>
                      <p className="text-xs font-semibold text-zinc-300">{value}</p>
                    </div>
                  ))}
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-6 flex-1">
                  {features.slice(0, 6).map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check size={13} className="text-indigo-400 mt-0.5 shrink-0" />
                      <span className="text-xs text-zinc-400">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link href={`/checkout?plan=${plan.slug}&billing=${billing}`}>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      plan.is_featured
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]"
                        : "glass border border-white/10 text-white hover:border-indigo-500/40"
                    }`}
                  >
                    Get Started
                    <ArrowRight size={14} />
                  </motion.button>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Enterprise CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 glass rounded-2xl border border-white/[0.08] p-8 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Star size={22} className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Need more power?</h3>
              <p className="text-zinc-400 text-sm">
                Custom bare-metal or dedicated servers for enterprise workloads.
              </p>
            </div>
          </div>
          <Link href="/contact">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="whitespace-nowrap flex items-center gap-2 glass border border-indigo-500/40 text-white font-semibold px-6 py-3 rounded-xl hover:border-indigo-500 transition-all cursor-pointer"
            >
              Contact Sales <ArrowRight size={16} />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
