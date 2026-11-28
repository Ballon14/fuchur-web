"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Globe, Activity, Wifi, Server } from "lucide-react";

interface Datacenter {
  id: string;
  city: string;
  country: string;
  region: "APAC" | "Europe" | "Americas";
  pingMs: number;
  uptime: string;
  x: number;
  y: number;
}

const DATACENTERS: Datacenter[] = [
  { id: "sg", city: "Singapore", country: "SG", region: "APAC", pingMs: 12, uptime: "99.99%", x: 76, y: 60 },
  { id: "tyo", city: "Tokyo", country: "JP", region: "APAC", pingMs: 28, uptime: "99.99%", x: 84, y: 40 },
  { id: "syd", city: "Sydney", country: "AU", region: "APAC", pingMs: 44, uptime: "99.98%", x: 86, y: 78 },
  { id: "fra", city: "Frankfurt", country: "DE", region: "Europe", pingMs: 36, uptime: "99.99%", x: 52, y: 34 },
  { id: "lhr", city: "London", country: "UK", region: "Europe", pingMs: 39, uptime: "99.99%", x: 47, y: 31 },
  { id: "ams", city: "Amsterdam", country: "NL", region: "Europe", pingMs: 35, uptime: "99.99%", x: 50, y: 32 },
  { id: "nyc", city: "New York", country: "US", region: "Americas", pingMs: 48, uptime: "99.99%", x: 28, y: 38 },
  { id: "lax", city: "Los Angeles", country: "US", region: "Americas", pingMs: 56, uptime: "99.99%", x: 16, y: 42 },
];

export function DatacenterShowcase() {
  const [region, setRegion] = useState<"ALL" | "APAC" | "Europe" | "Americas">("ALL");
  const [selected, setSelected] = useState<Datacenter>(DATACENTERS[0]);

  const visible =
    region === "ALL" ? DATACENTERS : DATACENTERS.filter((dc) => dc.region === region);

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-cyan-400 uppercase mb-4">
            Global Anycast Network
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5">
            Deploy closer to your{" "}
            <span className="text-gradient">users everywhere</span>
          </h2>
          <p className="text-zinc-400 text-lg">
            170+ edge & core locations connected via private 100Gbps fiber backbones.
            Inspect real-time regional latency below.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {(["ALL", "APAC", "Europe", "Americas"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                region === r
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.35)]"
                  : "glass border border-white/[0.08] text-zinc-400 hover:text-white"
              }`}
            >
              {r === "ALL" ? "All Regions (8 Core Hubs)" : r}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Interactive Cyber Map */}
          <div className="lg:col-span-7 glass rounded-3xl border border-white/[0.08] p-6 relative overflow-hidden min-h-[340px]">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(99,102,241,0.5) 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="relative z-10 flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Globe size={14} className="text-cyan-400" />
                <span>Live Backbone Topology</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                100Gbps Mesh Active
              </span>
            </div>

            {/* Map Grid Visualization */}
            <div className="relative h-64 rounded-2xl bg-[#050914] border border-white/[0.05] overflow-hidden">
              <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
                {visible.map((dc, idx) => {
                  const next = visible[(idx + 1) % visible.length];
                  return (
                    <line
                      key={`${dc.id}-${next.id}`}
                      x1={dc.x}
                      y1={dc.y}
                      x2={next.x}
                      y2={next.y}
                      stroke="url(#netGrad)"
                      strokeWidth="0.35"
                      strokeDasharray="1.5 1.5"
                    />
                  );
                })}
                <defs>
                  <linearGradient id="netGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>

              {visible.map((dc) => {
                const isSelected = selected.id === dc.id;
                return (
                  <button
                    key={dc.id}
                    onClick={() => setSelected(dc)}
                    style={{ left: `${dc.x}%`, top: `${dc.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  >
                    <span
                      className={`absolute inset-0 rounded-full animate-ping ${
                        isSelected ? "bg-cyan-400/60" : "bg-indigo-500/30"
                      }`}
                    />
                    <span
                      className={`relative flex w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                        isSelected
                          ? "bg-cyan-400 border-white scale-125 shadow-[0_0_20px_rgba(6,182,212,0.9)]"
                          : "bg-indigo-500 border-indigo-200/70 group-hover:scale-125"
                      }`}
                    />
                    <span className="absolute left-1/2 -translate-x-1/2 top-5 whitespace-nowrap px-2 py-0.5 rounded bg-black/80 border border-white/10 text-[10px] text-white font-medium opacity-90">
                      {dc.city}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Hub Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.06]">
              <div>
                <p className="text-xs text-zinc-500">Selected Datacenter</p>
                <p className="text-sm font-semibold text-white">
                  {selected.city}, {selected.country} ({selected.region})
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-xs text-zinc-500">Latency</p>
                  <p className="text-sm font-mono font-bold text-cyan-400">{selected.pingMs} ms</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Uptime</p>
                  <p className="text-sm font-mono font-bold text-emerald-400">{selected.uptime}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Datacenter List */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {visible.slice(0, 5).map((dc, i) => {
              const isSelected = selected.id === dc.id;
              return (
                <motion.button
                  key={dc.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelected(dc)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/15 border-indigo-500/40 shadow-[0_0_25px_rgba(99,102,241,0.2)]"
                      : "glass border-white/[0.07] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                      <Server size={16} className={isSelected ? "text-cyan-400" : "text-indigo-400"} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {dc.city} <span className="text-zinc-500 text-xs">({dc.country})</span>
                      </p>
                      <p className="text-xs text-zinc-500 flex items-center gap-1">
                        <Activity size={11} className="text-emerald-400" /> {dc.uptime} SLA
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400">
                    <Wifi size={13} />
                    {dc.pingMs}ms
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
