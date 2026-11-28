"use client";

import { motion } from "framer-motion";
import { Server, CreditCard, LifeBuoy, TrendingUp, ArrowUpRight, Plus } from "lucide-react";
import Link from "next/link";

const STAT_CARDS = [
  {
    icon: Server,
    label: "Active Servers",
    value: "0",
    change: null,
    color: "from-indigo-500 to-violet-600",
    glow: "rgba(99,102,241,0.3)",
  },
  {
    icon: CreditCard,
    label: "Monthly Spend",
    value: "$0.00",
    change: null,
    color: "from-cyan-500 to-blue-600",
    glow: "rgba(6,182,212,0.3)",
  },
  {
    icon: LifeBuoy,
    label: "Open Tickets",
    value: "0",
    change: null,
    color: "from-emerald-500 to-teal-600",
    glow: "rgba(16,185,129,0.3)",
  },
  {
    icon: TrendingUp,
    label: "Avg. Uptime",
    value: "—",
    change: null,
    color: "from-violet-500 to-purple-600",
    glow: "rgba(139,92,246,0.3)",
  },
];

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-zinc-500 text-sm mt-1">Welcome back! Here&apos;s your infrastructure at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ icon: Icon, label, value, color, glow }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -2, boxShadow: `0 0 30px ${glow}` }}
            className="glass rounded-2xl border border-white/[0.08] p-5 transition-all duration-300"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}
              style={{ boxShadow: `0 0 15px ${glow}` }}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-zinc-500 text-xs mb-1">{label}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Empty state — no servers yet */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass rounded-2xl border border-white/[0.08] p-16 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
          <Server size={28} className="text-indigo-400" />
        </div>
        <h3 className="text-white font-bold text-lg mb-2">No servers yet</h3>
        <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
          Deploy your first VPS server in under 60 seconds. Choose from 5 plans
          and 170+ global locations.
        </p>
        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-6 py-3 rounded-xl cursor-pointer"
          >
            <Plus size={18} />
            Deploy Your First VPS
            <ArrowUpRight size={16} />
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
