"use client";

import { motion } from "framer-motion";
import { Server, Plus, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function ServersPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Servers</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage your VPS instances</p>
        </div>
        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus size={16} />
            New Server
          </motion.button>
        </Link>
      </div>

      {/* Empty state */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl border border-white/[0.08] p-16 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
          <Server size={28} className="text-indigo-400" />
        </div>
        <h3 className="text-white font-bold text-lg mb-2">No servers found</h3>
        <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
          Your VPS servers will appear here after purchase.
        </p>
        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-6 py-3 rounded-xl cursor-pointer"
          >
            <Plus size={18} />
            Deploy VPS
            <ArrowUpRight size={16} />
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}
