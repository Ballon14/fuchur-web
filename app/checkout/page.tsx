"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  Server,
  Globe,
  Cpu,
  HardDrive,
  Shield,
  AlertCircle,
  CreditCard,
  QrCode,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

const PLAN_DATA: Record<
  string,
  {
    name: string;
    price_monthly: number;
    price_yearly: number;
    vcpu: number;
    ram_gb: number;
    storage_gb: number;
    os_options: string[];
    locations: { name: string; ping: string }[];
  }
> = {
  "vps-starter": {
    name: "Starter",
    price_monthly: 99000,
    price_yearly: 948000,
    vcpu: 1,
    ram_gb: 2,
    storage_gb: 40,
    os_options: ["Ubuntu 24.04 LTS", "Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9"],
    locations: [
      { name: "Singapore", ping: "12ms" },
      { name: "Germany (Frankfurt)", ping: "36ms" },
      { name: "US East (New York)", ping: "48ms" },
    ],
  },
  "vps-essential": {
    name: "Essential",
    price_monthly: 189000,
    price_yearly: 1812000,
    vcpu: 2,
    ram_gb: 4,
    storage_gb: 80,
    os_options: [
      "Ubuntu 24.04 LTS",
      "Ubuntu 22.04 LTS",
      "Debian 12",
      "AlmaLinux 9",
      "Windows Server 2022",
    ],
    locations: [
      { name: "Singapore", ping: "12ms" },
      { name: "Germany (Frankfurt)", ping: "36ms" },
      { name: "US East (New York)", ping: "48ms" },
      { name: "US West (Los Angeles)", ping: "56ms" },
      { name: "United Kingdom (London)", ping: "39ms" },
    ],
  },
  "vps-pro": {
    name: "Pro",
    price_monthly: 349000,
    price_yearly: 3348000,
    vcpu: 4,
    ram_gb: 8,
    storage_gb: 160,
    os_options: [
      "Ubuntu 24.04 LTS",
      "Ubuntu 22.04 LTS",
      "Debian 12",
      "AlmaLinux 9",
      "Windows Server 2022",
    ],
    locations: [
      { name: "Singapore", ping: "12ms" },
      { name: "Germany (Frankfurt)", ping: "36ms" },
      { name: "US East (New York)", ping: "48ms" },
      { name: "US West (Los Angeles)", ping: "56ms" },
      { name: "United Kingdom (London)", ping: "39ms" },
      { name: "Tokyo (Japan)", ping: "28ms" },
    ],
  },
  "vps-business": {
    name: "Business",
    price_monthly: 699000,
    price_yearly: 6708000,
    vcpu: 8,
    ram_gb: 16,
    storage_gb: 320,
    os_options: [
      "Ubuntu 24.04 LTS",
      "Ubuntu 22.04 LTS",
      "Debian 12",
      "AlmaLinux 9",
      "Windows Server 2022",
    ],
    locations: [
      { name: "Singapore", ping: "12ms" },
      { name: "Germany (Frankfurt)", ping: "36ms" },
      { name: "US East (New York)", ping: "48ms" },
      { name: "US West (Los Angeles)", ping: "56ms" },
      { name: "United Kingdom (London)", ping: "39ms" },
      { name: "Tokyo (Japan)", ping: "28ms" },
      { name: "Sydney (Australia)", ping: "44ms" },
    ],
  },
  "vps-elite": {
    name: "Elite",
    price_monthly: 1399000,
    price_yearly: 13428000,
    vcpu: 16,
    ram_gb: 32,
    storage_gb: 640,
    os_options: [
      "Ubuntu 24.04 LTS",
      "Ubuntu 22.04 LTS",
      "Debian 12",
      "AlmaLinux 9",
      "Windows Server 2022",
    ],
    locations: [
      { name: "Singapore", ping: "12ms" },
      { name: "Germany (Frankfurt)", ping: "36ms" },
      { name: "Tokyo (Japan)", ping: "28ms" },
      { name: "US East (New York)", ping: "48ms" },
    ],
  },
};

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planSlug = searchParams.get("plan") ?? "vps-pro";
  const billingParam = (searchParams.get("billing") as "monthly" | "yearly") ?? "monthly";

  const fallbackPlan = PLAN_DATA[planSlug] ?? PLAN_DATA["vps-pro"];
  const [livePlan, setLivePlan] = useState<typeof fallbackPlan | null>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const matched = data?.plans?.find((p: { slug: string }) => p.slug === planSlug);
        if (matched) {
          setLivePlan({
            name: matched.name,
            price_monthly: Number(matched.price_monthly),
            price_yearly: Number(matched.price_yearly ?? matched.price_monthly * 10),
            vcpu: matched.vcpu,
            ram_gb: matched.ram_gb,
            storage_gb: matched.storage_gb,
            os_options: fallbackPlan.os_options,
            locations: fallbackPlan.locations,
          });
        }
      })
      .catch(() => {});
  }, [planSlug, fallbackPlan.os_options, fallbackPlan.locations]);

  const plan = livePlan ?? fallbackPlan;

  const [billing, setBilling] = useState<"monthly" | "yearly">(
    billingParam === "yearly" ? "yearly" : "monthly"
  );
  const [os, setOs] = useState(plan.os_options[0]);
  const [location, setLocation] = useState(plan.locations[0].name);
  const [hostname, setHostname] = useState(`fuchur-${plan.name.toLowerCase()}-01`);
  const [gateway, setGateway] = useState<"midtrans" | "stripe">("midtrans");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const price = billing === "yearly" ? plan.price_yearly / 12 : plan.price_monthly;
  const total = billing === "yearly" ? plan.price_yearly : plan.price_monthly;

  const handleCheckout = async () => {
    setError(null);
    setLoading(true);
    try {
      const endpoint =
        gateway === "midtrans" ? "/api/midtrans/checkout" : "/api/stripe/checkout";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug,
          billingCycle: billing,
          os,
          location,
          hostname: hostname.trim(),
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        const currentUrl = `/checkout?plan=${planSlug}&billing=${billing}`;
        router.push(`/login?redirect_url=${encodeURIComponent(currentUrl)}`);
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "Checkout failed");
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error during checkout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Configure & Deploy VPS</h1>
          <p className="text-zinc-500">Customize your instance before provisioning</p>
        </motion.div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-3">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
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
                    type="button"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {plan.os_options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setOs(option)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {plan.locations.map((loc) => (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => setLocation(loc.name)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      location === loc.name
                        ? "border-cyan-500/40 bg-cyan-500/10 text-white"
                        : "border-white/[0.06] glass hover:border-white/20 text-zinc-400"
                    }`}
                  >
                    <span className="text-sm">{loc.name}</span>
                    <span className="text-xs font-mono text-cyan-400">{loc.ping}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Hostname */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Server size={16} className="text-violet-400" />
                Server Hostname
              </h3>
              <p className="text-xs text-zinc-500 mb-3">
                Letters, numbers, and hyphens only (e.g. prod-api-sg-01)
              </p>
              <input
                type="text"
                value={hostname}
                onChange={(e) => setHostname(e.target.value)}
                placeholder="my-awesome-server"
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors font-mono"
              />
            </div>

            {/* Payment Gateway */}
            <div className="glass rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-white font-semibold mb-4">Metode Pembayaran</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGateway("midtrans")}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    gateway === "midtrans"
                      ? "border-indigo-500/60 bg-indigo-500/15"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                      <QrCode size={15} className="text-indigo-400" /> Midtrans Snap
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                      IDR
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    QRIS, GoPay, OVO, Virtual Account (BCA/BNI/BRI/Mandiri), Kartu
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setGateway("stripe")}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    gateway === "stripe"
                      ? "border-indigo-500/60 bg-indigo-500/15"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                      <CreditCard size={15} className="text-violet-400" /> Stripe / Sandbox
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                      CARD
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Kartu Internasional atau Instant Sandbox Provisioning
                  </p>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Order summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-2"
          >
            <div className="glass rounded-2xl border border-indigo-500/20 p-5 sticky top-24">
              <h3 className="text-white font-semibold mb-5">Order Summary</h3>

              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-900/30 to-violet-900/20 border border-indigo-500/20 mb-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-bold text-lg">{plan.name} VPS</span>
                  <span className="text-xs text-indigo-400 uppercase font-semibold tracking-wider">
                    {billing}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { icon: Cpu, label: `${plan.vcpu} vCPU` },
                    { icon: Server, label: `${plan.ram_gb} GB RAM` },
                    { icon: HardDrive, label: `${plan.storage_gb} GB NVMe` },
                    { icon: Shield, label: "100G DDoS" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-1.5 text-zinc-300">
                      <Icon size={12} className="text-indigo-400" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mb-5 pb-5 border-b border-white/[0.06]">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Harga per bulan</span>
                  <span className="text-white">{formatPrice(price)}/bln</span>
                </div>
                {billing === "yearly" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-400">Hemat tahunan (20%)</span>
                    <span className="text-emerald-400">
                      -{formatPrice(plan.price_monthly * 12 - plan.price_yearly)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Region</span>
                  <span className="text-zinc-300">{location}</span>
                </div>
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>OS</span>
                  <span className="text-zinc-300">{os}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline mb-6">
                <span className="text-zinc-400 text-sm">Total bayar</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-white">{formatPrice(total)}</span>
                  <span className="text-zinc-500 text-xs">/{billing === "yearly" ? "thn" : "bln"}</span>
                </div>
              </div>

              <div className="space-y-2 mb-6">
                {["Instant provisioning (<60s)", "No setup fees", "Cancel anytime", "24/7 engineering support"].map(
                  (f) => (
                    <div key={f} className="flex items-center gap-2 text-xs text-zinc-400">
                      <Check size={12} className="text-emerald-400" />
                      {f}
                    </div>
                  )
                )}
              </div>

              <motion.button
                type="button"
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
                    Deploy & Pay Now
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>

              <p className="text-center text-xs text-zinc-600 mt-3">
                Secured by{" "}
                <span className="text-zinc-400">
                  {gateway === "midtrans" ? "Midtrans" : "Stripe"}
                </span>{" "}
                · 256-bit SSL
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-zinc-500 text-sm">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
