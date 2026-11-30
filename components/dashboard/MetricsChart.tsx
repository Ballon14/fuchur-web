"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { ServerMetricRow } from "@/types/database.types";

interface MetricsChartProps {
  metrics: ServerMetricRow[];
  source?: "proxmox" | "supabase";
}

export function MetricsChart({ metrics, source }: MetricsChartProps) {
  const chartData = metrics.map((m, idx) => {
    const prev = idx > 0 ? metrics[idx - 1] : null;
    const curBytes = (m.bandwidth_in ?? 0) + (m.bandwidth_out ?? 0);
    const prevBytes = prev ? (prev.bandwidth_in ?? 0) + (prev.bandwidth_out ?? 0) : curBytes;
    const dtSec = prev
      ? Math.max(1, (new Date(m.recorded_at).getTime() - new Date(prev.recorded_at).getTime()) / 1000)
      : 4;
    const deltaBytes = curBytes >= prevBytes ? curBytes - prevBytes : 0;
    const netMbps = Number(((deltaBytes * 8) / (dtSec * 1_000_000)).toFixed(2));

    return {
      time: new Date(m.recorded_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      cpu: Number(m.cpu_percent ?? 0),
      ram: Number(m.ram_percent ?? 0),
      disk: Number(m.disk_percent ?? 0),
      netMbps,
    };
  });

  if (chartData.length === 0) {
    return (
      <div className="glass rounded-2xl border border-white/[0.08] p-10 text-center text-sm text-zinc-500">
        Waiting for telemetry stream...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* CPU & RAM */}
      <div className="glass rounded-2xl border border-white/[0.08] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-white font-semibold text-sm flex items-center gap-2">
              CPU & Memory Utilization
              {source === "proxmox" && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  LIVE PROXMOX
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-500">Live percentage across allocated resources</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-indigo-400">
              <span className="w-2 h-2 rounded-full bg-indigo-500" /> CPU
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-cyan-500" /> RAM
            </span>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="#52525b" fontSize={10} unit="%" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1117",
                  border: "1px solid rgba(99,102,241,0.3)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#fff",
                }}
              />
              <Area
                type="monotone"
                dataKey="cpu"
                name="CPU %"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#cpuGrad)"
              />
              <Area
                type="monotone"
                dataKey="ram"
                name="RAM %"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#ramGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Network Throughput */}
      <div className="glass rounded-2xl border border-white/[0.08] p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-white font-semibold text-sm">Network Throughput</h3>
            <p className="text-xs text-zinc-500">Inbound + Outbound bandwidth (Mbps)</p>
          </div>
          <span className="text-xs font-mono text-emerald-400">10Gbps Port</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="netGradChart" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={10} unit=" Mb" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1117",
                  border: "1px solid rgba(16,185,129,0.3)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#fff",
                }}
              />
              <Area
                type="monotone"
                dataKey="netMbps"
                name="Throughput (Mbps)"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#netGradChart)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
