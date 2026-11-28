"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ArrowRight, Server, Globe, Cpu, HardDrive } from "lucide-react";
import Link from "next/link";

const PLAN_DATA: Record<string, {
  name: string; price_monthly: number; price_yearly: number;
  vcpu: number; ram_gb: number; storage_gb: number; os_options: string[]; locations: string[];
}> = {
  "vps-starter": { name: "Starter", price_monthly: 6.99, price_yearly: 69.99, vcpu: 1, ram_gb: 2, storage_gb: 40, os_options: ["Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9"], locations: ["Singapore", "Germany (Frankfurt)", "US East (New York)"] },
  "vps-essential": { name: "Essential", price_monthly: 12.99, price_yearly: 129.99, vcpu: 2, ram_gb: 4, storage_gb: 80, os_options: ["Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9", "Windows Server 2022"], locations: ["Singapore", "Germany (Frankfurt)", "US East (New York)", "US West (Los Angeles)", "United Kingdom (London)"] },
  "vps-pro": { name: "Pro", price_monthly: 24.99, price_yearly: 249.99, vcpu: 4, ram_gb: 8, storage_gb: 160, os_options: ["Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9", "Windows Server 2022"], locations: ["Singapore", "Germany (Frankfurt)", "US East (New York)", "US West (Los Angeles)", "United Kingdom (London)", "Tokyo (Japan)"] },
  "vps-business": { name: "Business", price_monthly: 49.99, price_yearly: 499.99, vcpu: 8, ram_gb: 16, storage_gb: 320, os_options: ["Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9", "Windows Server 2022"], locations: ["Singapore", "Germany (Frankfurt)", "US East (New York)", "US West (Los Angeles)", "United Kingdom (London)", "Tokyo (Japan)", "Sydney (Australia)"] },
  "vps-elite": { name: "Elite", price_monthly: 99.99, price_yearly: 999.99, vcpu: 16, ram_gb: 32, storage_gb: 640, os_options: ["Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9", "Windows Server 2022"], locations: ["All 170+ Locations"] },
};

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const planSlug = searchParams.get("plan") ?? "vps-pro";
  const billingParam = searchParams.get("billing") as "monthly" | "yearly" ?? "monthly";

  const plan = PLAN_DATA[planSlug] ?? PLAN_DATA["vps-pro"];

  const [billing, setBilling] = useState<"monthly" | "yearly">(billingParam);
  const [os, setOs] = useState(plan.os_options[0]);
  const [location, setLocation] = useState(plan.locations[0]);
  const [hostname, setHostname] = useState(`server-${Math.random().toString(36).slice(2, 7)}`);
  const [loading, setLoading] = useState(false);

  const price = billing === "yearly" ? plan.price_yearly / 12 : plan.price_monthly;
  const total = billing === "yearly" ? plan.price_yearly : plan.price_monthly;

  const handleCheckout = async () => {
    setLoading(true);
    // TODO: call /api/stripe/checkout
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Complete your order</h1>
          <p className="text-zinc-500">Configure and deploy your VPS server</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Config form — left */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-3 space-y-5"
          >
            {/* Billing cycle */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-4">Billing Cycle</h3>
              <div className="grid grid-cols-2 gap-3">
                {(["monthly", "yearly"] as const).map((b) => (
                  <button
                    key={b}
                    onClick={() => setBilling(b)}
                    className={`relative p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      billing === b
                        ? "border-indigo-500/50 bg-indigo-500/10"
                        : "border-white/[0.08] glass hover:border-white/20"
                    }`}
                  >
                    <p className="text-white font-medium capitalize">{b}</p>
                    <p className="text-sm mt-0.5">
                      {b === "yearly" ? (
                        <span className="text-emerald-400">Save 20%</span>
                      ) : (
                        <span className="text-zinc-500">Pay month to month</span>
                      )}
                    </p>
                    {billing === b && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                        <Check size={11} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* OS Selection */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Server size={16} className="text-indigo-400" />
                Operating System
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {plan.os_options.map((option) => (
                  <button
                    key={option}
                    onClick={() => setOs(option)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      os === option
                        ? "border-indigo-500/40 bg-indigo-500/10 text-white"
                        : "border-white/[0.06] glass hover:border-white/20 text-zinc-400"
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${os === option ? "bg-indigo-400" : "bg-zinc-700"}`} />
                    <span className="text-sm">{option}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Globe size={16} className="text-cyan-400" />
                Datacenter Location
              </h3>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors appearance-none cursor-pointer"
              >
                {plan.locations.map((loc) => (
                  <option key={loc} value={loc} className="bg-zinc-900">
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Hostname */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Server size={16} className="text-violet-400" />
                Server Hostname
              </h3>
              <input
                type="text"
                value={hostname}
                onChange={(e) => setHostname(e.target.value)}
                placeholder="my-awesome-server"
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors font-mono"
              />
            </div>
          </motion.div>

          {/* Order summary — right */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-2"
          >
            <div className="glass rounded-2xl border border-indigo-500/20 p-5 sticky top-24">
              <h3 className="text-white font-semibold mb-5">Order Summary</h3>

              {/* Plan */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-900/30 to-violet-900/20 border border-indigo-500/20 mb-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-bold text-lg">{plan.name}</span>
                  <span className="text-xs text-indigo-400 uppercase font-semibold tracking-wider">
                    {billing}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { icon: Cpu, label: `${plan.vcpu} vCPU` },
                    { icon: Server, label: `${plan.ram_gb} GB RAM` },
                    { icon: HardDrive, label: `${plan.storage_gb} GB NVMe` },
                    { icon: Globe, label: "DDoS Protection" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-1.5 text-zinc-400">
                      <Icon size={12} className="text-indigo-400" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="space-y-3 mb-5 pb-5 border-b border-white/[0.06]">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Base price</span>
                  <span className="text-white">${price.toFixed(2)}/mo</span>
                </div>
                {billing === "yearly" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-400">Yearly discount (20%)</span>
                    <span className="text-emerald-400">-${(plan.price_monthly * 12 - plan.price_yearly).toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-baseline mb-6">
                <span className="text-zinc-400 text-sm">Total {billing}</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-white">${total.toFixed(2)}</span>
                  <span className="text-zinc-500 text-xs">/{billing === "yearly" ? "year" : "month"}</span>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-2 mb-6">
                {["Free 7-day trial", "No setup fees", "Cancel anytime", "24/7 support"].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-zinc-400">
                    <Check size={12} className="text-emerald-400" />
                    {f}
                  </div>
                ))}
              </div>

              <motion.button
                onClick={handleCheckout}
                disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold py-3.5 rounded-xl cursor-pointer disabled:opacity-60 transition-all"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Proceed to Payment
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>

              <p className="text-center text-xs text-zinc-600 mt-3">
                Secured by{" "}
                <span className="text-zinc-400">Stripe</span> · 256-bit SSL
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
