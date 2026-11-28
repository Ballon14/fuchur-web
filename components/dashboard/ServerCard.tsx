"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Server, Cpu, HardDrive, Globe, RotateCw, Terminal, ArrowUpRight } from "lucide-react";
import type { ServerRow } from "@/types/database.types";
import { cn, getStatusBg, getStatusColor } from "@/lib/utils";

interface ServerCardProps {
  server: ServerRow;
  onAction?: (id: string, action: "restart" | "stop" | "start") => Promise<void>;
}

export function ServerCard({ server, onAction }: ServerCardProps) {
  const isRunning = server.status === "running";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, boxShadow: "0 0 35px rgba(99,102,241,0.18)" }}
      className="glass rounded-2xl border border-white/[0.08] hover:border-indigo-500/30 p-5 transition-all flex flex-col justify-between"
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Server size={18} className="text-indigo-400" />
            </div>
            <div className="min-w-0">
              <Link
                href={`/dashboard/servers/${server.id}`}
                className="text-white font-semibold text-sm hover:text-indigo-400 transition-colors truncate block"
              >
                {server.hostname}
              </Link>
              <p className="text-xs font-mono text-zinc-500">
                {server.ip_address || "Allocating IP..."}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border capitalize shrink-0",
              getStatusBg(server.status),
              getStatusColor(server.status)
            )}
          >
            <span className="relative flex h-2 w-2">
              {isRunning && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={cn(
                  "relative inline-flex rounded-full h-2 w-2",
                  isRunning ? "bg-emerald-500" : "bg-zinc-500"
                )}
              />
            </span>
            {server.status}
          </span>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] mb-4 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Cpu size={13} className="text-indigo-400 shrink-0" />
            <span>{server.vcpu ?? 2} vCPU</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <HardDrive size={13} className="text-cyan-400 shrink-0" />
            <span>{server.ram_gb ?? 4} GB</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400 truncate">
            <Globe size={13} className="text-violet-400 shrink-0" />
            <span className="truncate">{server.location ?? "SG"}</span>
          </div>
        </div>

        <p className="text-xs text-zinc-500 mb-4 truncate">
          OS: <span className="text-zinc-300">{server.os ?? "Ubuntu 24.04 LTS"}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
        {onAction && (
          <button
            type="button"
            onClick={() => onAction(server.id, isRunning ? "restart" : "start")}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg glass border border-white/[0.08] hover:border-indigo-500/30 text-xs text-zinc-300 hover:text-white transition-all cursor-pointer"
          >
            <RotateCw size={13} />
            {isRunning ? "Restart" : "Start"}
          </button>
        )}
        <Link
          href={`/dashboard/servers/${server.id}?tab=console`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg glass border border-white/[0.08] hover:border-cyan-500/30 text-xs text-zinc-300 hover:text-white transition-all"
        >
          <Terminal size={13} />
          Console
        </Link>
        <Link
          href={`/dashboard/servers/${server.id}`}
          className="p-2 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 hover:bg-indigo-500/25 transition-all"
          title="Server Details"
        >
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </motion.div>
  );
}
