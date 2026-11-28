"use client";

import { motion } from "framer-motion";
import { CreditCard, Download, Plus, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function BillingPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage your subscriptions and invoices</p>
      </div>

      {/* No active subscription */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl border border-white/[0.08] p-8"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
            <CreditCard size={22} className="text-cyan-400" />
          </div>
          <div>
            <h2 className="text-white font-semibold">No Active Subscription</h2>
            <p className="text-zinc-500 text-sm">Subscribe to a plan to get started</p>
          </div>
        </div>

        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer text-sm"
          >
            <Plus size={16} />
            Choose a Plan
            <ArrowUpRight size={14} />
          </motion.button>
        </Link>
      </motion.div>

      {/* Invoices table header */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Invoices</h2>
        <div className="glass rounded-2xl border border-white/[0.08] overflow-hidden">
          <div className="grid grid-cols-5 gap-4 px-6 py-3 border-b border-white/[0.06] text-xs text-zinc-600 uppercase tracking-wider">
            <span>Invoice</span>
            <span>Date</span>
            <span>Plan</span>
            <span>Amount</span>
            <span>Status</span>
          </div>
          <div className="p-12 text-center">
            <Download size={24} className="text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No invoices yet</p>
          </div>
        </div>
      </div>
    </div>
  );
}
