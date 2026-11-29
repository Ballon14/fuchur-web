"use client";

import { motion } from "framer-motion";
import { CreditCard, LifeBuoy, Server, ShieldCheck, Users } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { AdminOverviewView } from "@/components/admin/AdminOverviewView";
import { useAdminData } from "@/hooks/useAdminData";
import { cn, formatPrice } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { loading, forbidden, dbWarning, stats, servers, orders, tickets } = useAdminData();

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      title="Executive NOC"
      subtitle="Ringkasan real-time revenue Rupiah, kesehatan node VPS, dan antrean support."
      rightSlot={
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono text-emerald-300">
          <ShieldCheck size={14} /> SYSTEMS NOMINAL
        </div>
      }
    >
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: CreditCard, label: "Total Revenue (IDR)", value: formatPrice(stats.totalRevenue), accent: "border-emerald-500/25 text-emerald-400" },
            { icon: Server, label: "Node VPS Aktif", value: `${stats.activeServers} / ${stats.totalServers}`, accent: "border-cyan-500/25 text-cyan-400" },
            { icon: Users, label: "Customer Terdaftar", value: String(stats.totalCustomers), accent: "border-indigo-500/25 text-indigo-400" },
            { icon: LifeBuoy, label: "Antrean Tiket Aktif", value: String(stats.openTickets), accent: "border-amber-500/25 text-amber-400" },
          ].map(({ icon: Icon, label, value, accent }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn("rounded-2xl bg-[#070d1a]/90 border p-5 flex items-center justify-between", accent)}
            >
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">{label}</p>
                <p className="text-2xl font-bold text-white mt-1.5">{value}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                <Icon size={20} />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AdminOverviewView servers={servers} orders={orders} tickets={tickets} />
    </AdminGuardShell>
  );
}
