"use client";

import { Bell, Search, Plus } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#030712]/80 backdrop-blur-xl px-6 py-4">
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="flex-1 relative max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input
            type="text"
            placeholder="Search servers, invoices..."
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500/40 transition-colors"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Deploy button */}
          <Link href="/pricing">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(99,102,241,0.4)" }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              <Plus size={16} />
              Deploy VPS
            </motion.button>
          </Link>

          {/* Notifications */}
          <button className="relative w-10 h-10 glass border border-white/[0.06] hover:border-indigo-500/30 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white transition-all cursor-pointer">
            <Bell size={18} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
}
