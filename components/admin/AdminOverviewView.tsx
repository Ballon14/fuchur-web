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
import Link from "next/link";
import { Globe, CreditCard, LifeBuoy, Server, TrendingUp, ArrowUpRight } from "lucide-react";
import type { OrderRow, ServerRow, TicketRow } from "@/types/database.types";
import { formatPrice } from "@/lib/utils";

interface AdminOverviewViewProps {
  servers: ServerRow[];
  orders: OrderRow[];
  tickets: TicketRow[];
}

const TOOLTIP_STYLE = {
  backgroundColor: "#111827",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#f9fafb",
  boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
};

export function AdminOverviewView({ servers, orders, tickets }: AdminOverviewViewProps) {
  const serverStatusChartData = [
    { name: "Running", count: servers.filter((s) => s.status === "running").length },
    { name: "Provision", count: servers.filter((s) => s.status === "provisioning").length },
    { name: "Stopped", count: servers.filter((s) => s.status === "stopped").length },
    { name: "Suspended", count: servers.filter((s) => s.status === "suspended").length },
  ];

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
          { label: "Sen", amount: 0 },
          { label: "Sel", amount: 0 },
          { label: "Rab", amount: 0 },
          { label: "Kam", amount: 0 },
          { label: "Jum", amount: 0 },
        ];

  const clusters = [
    {
      name: "Singapore",
      ping: "12ms",
      count: servers.filter((s) => (s.location ?? "").includes("Singapore")).length,
    },
    {
      name: "Frankfurt",
      ping: "36ms",
      count: servers.filter((s) => (s.location ?? "").includes("Germany")).length,
    },
    {
      name: "Tokyo",
      ping: "28ms",
      count: servers.filter((s) => (s.location ?? "").includes("Tokyo")).length,
    },
    {
      name: "New York",
      ping: "48ms",
      count: servers.filter((s) => (s.location ?? "").includes("New York")).length,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Area Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp size={15} className="text-emerald-400" />
                Arus Revenue (IDR)
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">10 order terbaru yang masuk ke billing</p>
            </div>
            <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              IDR Billing
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v) => formatPrice(Number(v ?? 0))} contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="Revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Server Status Bar Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Server size={15} className="text-violet-400" />
                Status VPS Fleet
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Distribusi status seluruh node</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serverStatusChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Node VPS" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Datacenter health */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {clusters.map((c) => (
          <div
            key={c.name}
            className="rounded-xl bg-[#111827] border border-white/[0.08] p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <Globe size={15} className="text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{c.name}</p>
                <p className="text-xs text-gray-500">{c.count} node VPS</p>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-400">{c.ping}</span>
          </div>
        ))}
      </div>

      {/* Recent Orders & Tickets feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Orders feed */}
        <div className="rounded-2xl bg-[#111827] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CreditCard size={15} className="text-emerald-400" />
              Transaksi Terbaru
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              Lihat Semua <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {orders.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <CreditCard size={24} className="mx-auto mb-2 text-gray-700" />
                <p className="text-sm text-gray-500">Belum ada transaksi masuk.</p>
              </div>
            ) : (
              orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {o.hostname ?? "VPS Order"}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {o.billing_cycle} · {o.location_choice ?? "Global"}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="text-sm font-bold text-emerald-400">{formatPrice(Number(o.amount))}</p>
                    <p className="text-xs text-gray-500 capitalize">{o.status}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tickets feed */}
        <div className="rounded-2xl bg-[#111827] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <LifeBuoy size={15} className="text-amber-400" />
              Antrean Tiket Support
            </h2>
            <Link
              href="/admin/tickets"
              className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              Ticket Desk <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {tickets.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <LifeBuoy size={24} className="mx-auto mb-2 text-gray-700" />
                <p className="text-sm text-gray-500">Tidak ada tiket aktif saat ini.</p>
              </div>
            ) : (
              tickets.slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{t.title}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      {t.category ?? "general"} · Priority {t.priority}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                      t.status === "open"
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/25"
                        : t.status === "in_progress"
                        ? "bg-blue-500/15 text-blue-400 border-blue-500/25"
                        : "bg-white/[0.05] text-gray-400 border-white/[0.08]"
                    }`}
                  >
                    {t.status.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
