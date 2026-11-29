"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Globe, CreditCard, LifeBuoy, Server } from "lucide-react";
import type { OrderRow, ServerRow, TicketRow } from "@/types/database.types";
import { formatPrice } from "@/lib/utils";

interface AdminOverviewViewProps {
  servers: ServerRow[];
  orders: OrderRow[];
  tickets: TicketRow[];
  onNavigateTab: (tab: "servers" | "orders" | "tickets") => void;
}

export function AdminOverviewView({
  servers,
  orders,
  tickets,
  onNavigateTab,
}: AdminOverviewViewProps) {
  const serverStatusChartData = [
    { name: "Running", count: servers.filter((s) => s.status === "running").length },
    { name: "Provision", count: servers.filter((s) => s.status === "provisioning").length },
    { name: "Stopped", count: servers.filter((s) => s.status === "stopped").length },
    { name: "Suspended", count: servers.filter((s) => s.status === "suspended").length },
  ];

  // Revenue timeline from orders (fallback baseline points if few orders yet)
  const revenueData =
    orders.length > 0
      ? [...orders]
          .slice(0, 10)
          .reverse()
          .map((o, idx) => ({
            label: o.hostname ? o.hostname.slice(0, 10) : `#${idx + 1}`,
            amount: Number(o.amount ?? 0),
          }))
      : [
          { label: "Mon", amount: 0 },
          { label: "Tue", amount: 0 },
          { label: "Wed", amount: 0 },
          { label: "Thu", amount: 0 },
          { label: "Fri", amount: 0 },
        ];

  const clusters = [
    { name: "Singapore", ping: "12ms", count: servers.filter((s) => (s.location ?? "").includes("Singapore")).length },
    { name: "Frankfurt", ping: "36ms", count: servers.filter((s) => (s.location ?? "").includes("Germany")).length },
    { name: "Tokyo", ping: "28ms", count: servers.filter((s) => (s.location ?? "").includes("Tokyo")).length },
    { name: "New York", ping: "48ms", count: servers.filter((s) => (s.location ?? "").includes("New York")).length },
  ];

  return (
    <div className="space-y-6">
      {/* Dual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[#070d1a]/90 border border-cyan-500/15 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-white">Arus Transaksi & Revenue (IDR)</h2>
              <p className="text-xs text-zinc-500">Order terbaru yang masuk ke sistem billing</p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              IDR BILLING
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                <Tooltip
                  formatter={(v) => formatPrice(Number(v ?? 0))}
                  contentStyle={{
                    backgroundColor: "#060c18",
                    border: "1px solid rgba(16,185,129,0.35)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="Nominal"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#adminRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#070d1a]/90 border border-cyan-500/15 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-white">Status Fleet VPS</h2>
              <p className="text-xs text-zinc-500">Distribusi node aktif vs nonaktif</p>
            </div>
            <Server size={16} className="text-cyan-400" />
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serverStatusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#060c18",
                    border: "1px solid rgba(6,182,212,0.35)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="count" name="Node VPS" fill="#06b6d4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Regional Datacenter Health */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {clusters.map((c) => (
          <div
            key={c.name}
            className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.07] p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <Globe size={16} className="text-cyan-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">{c.name}</p>
                <p className="text-[11px] text-zinc-500">{c.count} VPS node</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-emerald-400">{c.ping}</span>
          </div>
        ))}
      </div>

      {/* Recent Orders & Ticket Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CreditCard size={15} className="text-emerald-400" /> Transaksi Terbaru
            </h2>
            <button onClick={() => onNavigateTab("orders")} className="text-xs text-cyan-400 hover:underline cursor-pointer">
              Lihat Semua →
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">Belum ada transaksi masuk.</p>
          ) : (
            orders.slice(0, 5).map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{o.hostname ?? "VPS Order"}</p>
                  <p className="text-zinc-500 capitalize">
                    {o.billing_cycle} · {o.location_choice ?? "Global"}
                  </p>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="font-semibold text-emerald-400">{formatPrice(Number(o.amount))}</p>
                  <p className="text-[10px] text-zinc-500 capitalize">{o.status}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <LifeBuoy size={15} className="text-amber-400" /> Antrean Tiket Support
            </h2>
            <button onClick={() => onNavigateTab("tickets")} className="text-xs text-cyan-400 hover:underline cursor-pointer">
              Buka Ticket Desk →
            </button>
          </div>
          {tickets.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">Tidak ada tiket aktif saat ini.</p>
          ) : (
            tickets.slice(0, 5).map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{t.title}</p>
                  <p className="text-zinc-500 capitalize">
                    {t.category ?? "general"} · {t.priority}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 capitalize shrink-0 ml-2 text-[11px]">
                  {t.status.replace("_", " ")}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
