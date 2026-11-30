"use client";

import { useEffect, useState } from "react";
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
import { Globe, CreditCard, LifeBuoy, Server, TrendingUp, ArrowUpRight, Cpu } from "lucide-react";
import type { OrderRow, ServerRow, TicketRow } from "@/types/database.types";
import { formatPrice } from "@/lib/utils";

interface ProxmoxNodeItem {
  node: string;
  status: string;
  cpu: number;
  maxcpu: number;
  mem: number;
  maxmem: number;
  uptime?: number;
}

interface ProxmoxVmItem {
  vmid: number;
  name?: string;
  node: string;
  status: string;
  template?: number;
  cpu?: number;
  maxcpu?: number;
  mem?: number;
  maxmem?: number;
}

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
  const [pveNodes, setPveNodes] = useState<ProxmoxNodeItem[]>([]);
  const [pveVms, setPveVms] = useState<ProxmoxVmItem[]>([]);
  const [pveError, setPveError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/proxmox")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.nodes)) setPveNodes(data.nodes);
        if (Array.isArray(data.vms)) setPveVms(data.vms);
        if (data.error) setPveError(data.error);
      })
      .catch(() => {});
  }, []);

  const pveVmCount = pveVms.length;
  const pveRunning = pveVms.filter((v) => v.status === "running" && !v.template).length;
  const pveStopped = pveVms.filter((v) => v.status === "stopped" && !v.template).length;
  const pveTemplates = pveVms.filter((v) => v.template === 1).length;

  const serverStatusChartData =
    pveVms.length > 0
      ? [
          { name: "Running", count: pveRunning },
          { name: "Stopped", count: pveStopped },
          { name: "Template", count: pveTemplates },
          { name: "Billing VPS", count: servers.length },
        ]
      : [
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
      name: "Purworejo (ID-PWR1)",
      ping: "4ms",
      count: servers.length,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Area Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-white/8 p-6">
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
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-white/8 p-6">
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

      {/* Datacenter & Proxmox Cluster health */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3">
          {clusters.map((c) => (
            <div
              key={c.name}
              className="rounded-xl bg-[#111827] border border-white/8 p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <Globe size={15} className="text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{c.name}</p>
                  <p className="text-xs text-gray-500">
                    {c.count} VPS Supabase · {pveVmCount} VM/CT di Proxmox Cluster
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400">{c.ping}</span>
            </div>
          ))}
        </div>

        {pveError && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 text-xs text-amber-300">
            Proxmox Cluster: {pveError}
          </div>
        )}

        {pveNodes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pveNodes.map((n) => {
              const cpuPct = Math.min(100, Math.round((n.cpu ?? 0) * 100));
              const memUsedGb = (n.mem ?? 0) / 1024 ** 3;
              const memMaxGb = Math.max(0.1, (n.maxmem ?? 1) / 1024 ** 3);
              const memPct = Math.min(100, Math.round((memUsedGb / memMaxGb) * 100));
              const nodeRunningVms = pveVms.filter((v) => v.node === n.node && v.status === "running").length;
              const nodeTotalVms = pveVms.filter((v) => v.node === n.node).length;
              const uptimeDays = n.uptime ? Math.floor(n.uptime / 86400) : 0;
              const uptimeHours = n.uptime ? Math.floor((n.uptime % 86400) / 3600) : 0;

              return (
                <div
                  key={n.node}
                  className="rounded-xl bg-[#111827] border border-white/8 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                        <Cpu size={15} className="text-violet-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">Node {n.node}</p>
                        <p className="text-xs text-gray-500">
                          {nodeRunningVms} running / {nodeTotalVms} total VM · Uptime {uptimeDays}d {uptimeHours}h
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                        n.status === "online"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                          : "bg-rose-500/15 text-rose-400 border-rose-500/25"
                      }`}
                    >
                      {n.status}
                    </span>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                        <span>CPU ({n.maxcpu} cores)</span>
                        <span className="font-mono text-white">{cpuPct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                        <div className="h-full rounded-full bg-violet-500" style={{ width: `${cpuPct}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                        <span>RAM</span>
                        <span className="font-mono text-white">
                          {memUsedGb.toFixed(1)} / {memMaxGb.toFixed(1)} GB ({memPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${memPct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Orders & Tickets feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Orders feed */}
        <div className="rounded-2xl bg-[#111827] border border-white/8 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/7">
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
          <div className="divide-y divide-white/5">
            {orders.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <CreditCard size={24} className="mx-auto mb-2 text-gray-700" />
                <p className="text-sm text-gray-500">Belum ada transaksi masuk.</p>
              </div>
            ) : (
              orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-white/2 transition-colors">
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
        <div className="rounded-2xl bg-[#111827] border border-white/8 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/7">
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
          <div className="divide-y divide-white/5">
            {tickets.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <LifeBuoy size={24} className="mx-auto mb-2 text-gray-700" />
                <p className="text-sm text-gray-500">Tidak ada tiket aktif saat ini.</p>
              </div>
            ) : (
              tickets.slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-white/2 transition-colors">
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
                        : "bg-white/5 text-gray-400 border-white/8"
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
