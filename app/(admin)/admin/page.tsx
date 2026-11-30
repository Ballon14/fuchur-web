"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Server,
  Users,
  LifeBuoy,
  ArrowUpRight,
  Layers,
  CreditCard,
  Eye,
  Globe,
} from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { AdminOverviewView } from "@/components/admin/AdminOverviewView";
import { useAdminData } from "@/hooks/useAdminData";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { VisitorStats } from "@/lib/visitors";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";

const KPI_CARDS = [
  {
    key: "revenue" as const,
    icon: TrendingUp,
    label: "Total Revenue",
    sub: "Order aktif & proses",
    color: "text-emerald-400",
    iconBg: "bg-emerald-500/10 border-emerald-500/20",
    accent: "border-l-emerald-500",
    href: "/admin/orders",
  },
  {
    key: "servers" as const,
    icon: Server,
    label: "Node VPS Aktif",
    sub: "Dari seluruh instance",
    color: "text-violet-400",
    iconBg: "bg-violet-500/10 border-violet-500/20",
    accent: "border-l-violet-500",
    href: "/admin/servers",
  },
  {
    key: "customers" as const,
    icon: Users,
    label: "Total Customer",
    sub: "Akun terdaftar",
    color: "text-indigo-400",
    iconBg: "bg-indigo-500/10 border-indigo-500/20",
    accent: "border-l-indigo-500",
    href: "/admin/customers",
  },
  {
    key: "tickets" as const,
    icon: LifeBuoy,
    label: "Open Tickets",
    sub: "Open & in progress",
    color: "text-amber-400",
    iconBg: "bg-amber-500/10 border-amber-500/20",
    accent: "border-l-amber-500",
    href: "/admin/tickets",
  },
];

export default function AdminOverviewPage() {
  const { loading, forbidden, dbWarning, stats, servers, orders, tickets } =
    useAdminData();
  const [visitors, setVisitors] = useState<VisitorStats | null>(null);

  const loadVisitors = useCallback(() => {
    fetch("/api/visitors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: VisitorStats | null) => {
        if (data) setVisitors(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadVisitors();
  }, [loadVisitors]);

  useRealtimeSync({
    scope: "admin",
    channels: ["visitors"],
    enabled: !forbidden,
    onSync: loadVisitors,
  });

  const kpiValues: Record<string, string> = stats
    ? {
        revenue: formatPrice(stats.totalRevenue),
        servers: `${stats.activeServers} / ${stats.totalServers}`,
        customers: String(stats.totalCustomers),
        tickets: String(stats.openTickets),
      }
    : { revenue: "—", servers: "—", customers: "—", tickets: "—" };

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      title="Executive Overview"
      subtitle="Ringkasan real-time revenue IDR, kesehatan node VPS, dan antrean support."
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_CARDS.map(({ key, icon: Icon, label, sub, color, iconBg, accent, href }, idx) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <Link href={href} className="block group">
              <div
                className={`relative rounded-2xl bg-[#111827] border border-white/8 hover:border-white/14 p-5 transition-all border-l-4 ${accent} shadow-sm`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${iconBg}`}
                  >
                    <Icon size={20} className={color} />
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-gray-600 group-hover:text-gray-400 transition-colors"
                  />
                </div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                  {label}
                </p>
                <p className={`text-2xl font-bold ${color} leading-tight`}>
                  {kpiValues[key]}
                </p>
                <p className="text-xs text-gray-600 mt-1">{sub}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Live Visitor Counter Banner */}
      <div className="rounded-2xl bg-[#111827] border border-cyan-500/20 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center">
            <Eye size={20} className="text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-white">Live Visitor Count</p>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Realtime
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Pengunjung aktif di website saat ini berdasarkan heartbeat sesi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Total Kunjungan</p>
            <p className="text-xl font-bold text-white">
              {(visitors?.totalVisits ?? 0).toLocaleString("id-ID")}
            </p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Sedang Online</p>
            <p className="text-xl font-bold text-cyan-400">{visitors?.onlineCount ?? 0}</p>
          </div>
          <div className="h-8 w-px bg-white/10 hidden sm:block" />
          <div className="hidden sm:block">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Page Views</p>
            <p className="text-xl font-bold text-indigo-400">
              {(visitors?.totalPageViews ?? 0).toLocaleString("id-ID")}
            </p>
          </div>
          {visitors && visitors.topPaths.length > 0 && (
            <>
              <div className="h-8 w-px bg-white/10 hidden lg:block" />
              <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-400">
                <Globe size={13} className="text-cyan-400" />
                <span>Top:</span>
                <span className="font-mono text-gray-200">{visitors.topPaths[0].path}</span>
                <span className="text-cyan-400 font-semibold">({visitors.topPaths[0].count})</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Server, label: "Kelola VPS Fleet", href: "/admin/servers", color: "text-violet-400" },
          { icon: CreditCard, label: "Cek Orders & Revenue", href: "/admin/orders", color: "text-emerald-400" },
          { icon: LifeBuoy, label: "Buka Ticket Desk", href: "/admin/tickets", color: "text-amber-400" },
          { icon: Layers, label: "Edit & Tambah Plans", href: "/admin/plans", color: "text-indigo-400" },
        ].map(({ icon: Icon, label, href, color }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#111827] border border-white/8 hover:border-violet-500/35 hover:bg-[#1a2234] transition-all group"
          >
            <span className="flex items-center gap-2.5 text-xs font-semibold text-gray-200 group-hover:text-white">
              <Icon size={15} className={color} />
              {label}
            </span>
            <ArrowUpRight size={14} className="text-gray-600 group-hover:text-violet-400 transition-colors" />
          </Link>
        ))}
      </div>

      {/* Charts & feeds */}
      <AdminOverviewView servers={servers} orders={orders} tickets={tickets} />
    </AdminGuardShell>
  );
}
