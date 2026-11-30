"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Server, Plus, ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { ServerRow } from "@/types/database.types";
import { ServerCard } from "@/components/dashboard/ServerCard";

export default function ServersPage() {
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchServers = useCallback(() => {
    fetch("/api/servers")
      .then((res) => (res.ok ? res.json() : { servers: [] }))
      .then((data) => {
        setServers(data.servers ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useRealtimeSync({
    scope: "user",
    channels: ["servers"],
    onSync: fetchServers,
  });

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleAction = async (id: string, action: "restart" | "stop" | "start") => {
    const res = await fetch(`/api/servers/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const { server } = await res.json();
      setServers((prev) => prev.map((s) => (s.id === id ? server : s)));
    }
  };

  const filtered = servers.filter((s) => {
    const matchesQuery =
      s.hostname.toLowerCase().includes(query.toLowerCase()) ||
      (s.ip_address ?? "").includes(query) ||
      (s.location ?? "").toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

      {/* Filters */}
      {servers.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by hostname, IP, region..."
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500/40"
            />
          </div>

          <div className="flex gap-2">
            {["all", "running", "stopped"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium capitalize transition-all cursor-pointer ${
                  statusFilter === status
                    ? "bg-indigo-600 text-white"
                    : "glass border border-white/[0.08] text-zinc-400 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass rounded-2xl border border-white/[0.06] h-56 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-white/[0.08] p-16 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
            <Server size={28} className="text-indigo-400" />
          </div>
          <h3 className="text-white font-bold text-lg mb-2">
            {servers.length === 0 ? "No servers found" : "No matching servers"}
          </h3>
          <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
            {servers.length === 0
              ? "Your VPS servers will appear here immediately after purchase."
              : "Try adjusting your search query or status filter."}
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((server) => (
            <ServerCard key={server.id} server={server} onAction={handleAction} />
          ))}
        </div>
      )}
    </div>
  );
}
