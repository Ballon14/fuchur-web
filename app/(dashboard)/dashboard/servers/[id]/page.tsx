"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Server,
  Cpu,
  HardDrive,
  Globe,
  RotateCw,
  Power,
  Terminal,
  Activity,
  Settings,
  Trash2,
  Copy,
  Check,
} from "lucide-react";
import type { ServerRow } from "@/types/database.types";
import { useServerMetrics } from "@/hooks/useServerMetrics";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { MetricsChart } from "@/components/dashboard/MetricsChart";
import { XtermConsole } from "@/components/dashboard/XtermConsole";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate, getStatusBg, getStatusColor } from "@/lib/utils";

type TabType = "overview" | "metrics" | "console" | "settings";

export default function ServerDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const serverId = params.id;

  const initialTab = (searchParams.get("tab") as TabType) || "overview";
  const [tab, setTab] = useState<TabType>(initialTab);
  const [server, setServer] = useState<ServerRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [copiedIp, setCopiedIp] = useState(false);

  // Settings form state
  const [newHostname, setNewHostname] = useState("");
  const [reinstallOs, setReinstallOs] = useState("Ubuntu 24.04 LTS");
  const [elapsedSec, setElapsedSec] = useState(0);
  const toast = useToast();

  const { metrics, source: metricsSource } = useServerMetrics(serverId, server?.status === "running");

  useEffect(() => {
    if (server?.status !== "provisioning") return;
    const tick = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    const poll = setInterval(() => {
      fetch(`/api/servers/${serverId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.server) {
            setServer(data.server);
            if (data.server.status === "running") {
              toast.success("VM selesai di-clone dan sudah aktif (running)!");
            }
          }
        })
        .catch(() => {});
    }, 3000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [server?.status, serverId, toast]);

  const fetchServerDetail = useCallback(() => {
    fetch(`/api/servers/${serverId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.server) {
          setServer(data.server);
          setNewHostname(data.server.hostname);
          setReinstallOs(data.server.os || "Ubuntu 24.04 LTS");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [serverId]);

  useRealtimeSync({
    scope: "user",
    channels: ["servers"],
    onSync: fetchServerDetail,
  });

  useEffect(() => {
    fetchServerDetail();
  }, [fetchServerDetail]);

  const runAction = async (action: "start" | "stop" | "restart" | "reinstall", os?: string) => {
    setActionBusy(true);
    const res = await fetch(`/api/servers/${serverId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, os }),
    });
    if (res.ok) {
      const data = await res.json();
      setServer(data.server);
      toast.success(`Aksi server '${action}' berhasil dijalankan.`);
    } else {
      const err = await res.json().catch(() => ({}));
      toast.error(err.error ?? `Gagal menjalankan aksi '${action}'.`);
    }
    setActionBusy(false);
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBusy(true);
    const res = await fetch(`/api/servers/${serverId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostname: newHostname.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setServer(data.server);
      toast.success("Hostname server berhasil diperbarui.");
    } else {
      const err = await res.json().catch(() => ({}));
      toast.error(err.error ?? "Gagal memperbarui hostname.");
    }
    setActionBusy(false);
  };

  const handleDelete = async () => {
    setActionBusy(true);
    const res = await fetch(`/api/servers/${serverId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Server berhasil dihapus.");
      router.push("/dashboard/servers");
    } else {
      toast.error("Gagal menghapus server.");
    }
    setActionBusy(false);
  };

  const handleCopyIp = () => {
    if (!server?.ip_address) return;
    navigator.clipboard.writeText(server.ip_address);
    setCopiedIp(true);
    toast.info(`IP ${server.ip_address} disalin ke clipboard.`);
    setTimeout(() => setCopiedIp(false), 1500);
  };

  if (loading) {
    return <div className="glass rounded-2xl p-12 text-center text-zinc-500">Loading server...</div>;
  }

  if (!server) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <p className="text-white font-semibold mb-3">Server not found</p>
        <Link href="/dashboard/servers" className="text-sm text-indigo-400 hover:text-indigo-300">
          Back to Servers
        </Link>
      </div>
    );
  }

  const latest = metrics[metrics.length - 1];

  return (
    <div className={cn("mx-auto space-y-6", tab === "console" ? "w-full max-w-none" : "max-w-7xl")}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/servers"
            className="p-2.5 rounded-xl glass border border-white/[0.08] text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">{server.hostname}</h1>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize",
                  getStatusBg(server.status),
                  getStatusColor(server.status)
                )}
              >
                {server.status}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
              <button
                onClick={handleCopyIp}
                className="flex items-center gap-1.5 font-mono text-zinc-300 hover:text-indigo-400 cursor-pointer"
              >
                {server.ip_address ?? "Allocating..."}
                {copiedIp ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              </button>
              <span>·</span>
              <span>{server.location}</span>
              <span>·</span>
              <span>{server.os}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={actionBusy}
            onClick={() => runAction(server.status === "running" ? "stop" : "start")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass border border-white/[0.08] hover:border-white/25 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
          >
            <Power size={14} className={server.status === "running" ? "text-rose-400" : "text-emerald-400"} />
            {server.status === "running" ? "Power Off" : "Boot Server"}
          </button>
          <button
            disabled={actionBusy}
            onClick={() => runAction("restart")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/30 text-xs font-medium text-indigo-300 cursor-pointer disabled:opacity-50"
          >
            <RotateCw size={14} />
            Restart
          </button>
        </div>
      </div>

      {server.status === "provisioning" && (
        <div className="glass rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <RotateCw size={15} className="text-amber-400 animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Menyiapkan VM di Proxmox Cluster Purworejo...
                </p>
                <p className="text-xs text-zinc-400">
                  Proses clone template, konfigurasi vCPU/RAM, dan boot otomatis sedang berjalan. Console akan aktif otomatis.
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold text-amber-300 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/25 shrink-0">
              {elapsedSec}s
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-700"
              style={{ width: `${Math.min(92, 18 + elapsedSec * 2)}%` }}
            />
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/[0.06] pb-3 overflow-x-auto">
        {[
          { id: "overview" as const, label: "Overview", icon: Server },
          { id: "metrics" as const, label: "Live Metrics", icon: Activity },
          { id: "console" as const, label: "SSH Console", icon: Terminal },
          { id: "settings" as const, label: "Settings", icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              tab === id
                ? "bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Cpu, label: "vCPU", value: `${server.vcpu ?? 2} Cores`, sub: `${latest?.cpu_percent ?? 22}% current` },
              { icon: Server, label: "Memory", value: `${server.ram_gb ?? 4} GB`, sub: `${latest?.ram_percent ?? 41}% current` },
              { icon: HardDrive, label: "NVMe Disk", value: `${server.storage_gb ?? 80} GB`, sub: `${latest?.disk_percent ?? 18}% used` },
              { icon: Globe, label: "Region", value: server.location ?? "Purworejo (ID-PWR1)", sub: `Created ${formatDate(server.created_at)}` },
            ].map(({ icon: Icon, label, value, sub }) => (
              <div key={label} className="glass rounded-2xl border border-white/[0.08] p-5">
                <Icon size={18} className="text-indigo-400 mb-3" />
                <p className="text-xs text-zinc-500">{label}</p>
                <p className="text-xl font-bold text-white mt-0.5">{value}</p>
                <p className="text-[11px] text-zinc-500 mt-1">{sub}</p>
              </div>
            ))}
          </div>

          <MetricsChart metrics={metrics} source={metricsSource} />
        </div>
      )}

      {tab === "metrics" && <MetricsChart metrics={metrics} source={metricsSource} />}

      {tab === "console" &&
        (server.status === "provisioning" ? (
          <div className="glass rounded-2xl border border-white/[0.08] p-12 text-center space-y-3">
            <RotateCw size={28} className="text-amber-400 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-white">
              Menunggu VM selesai di-clone & dinyalakan... ({elapsedSec}s)
            </p>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Terminal WebSSH (xterm.js) akan terbuka otomatis begitu Proxmox menyelesaikan proses provisioning.
            </p>
          </div>
        ) : (
          <XtermConsole
            serverId={server.id}
            hostname={server.hostname}
            ipAddress={server.ip_address}
            os={server.os}
            vcpu={server.vcpu}
            ramGb={server.ram_gb}
            storageGb={server.storage_gb}
            location={server.location}
            onIpResolved={(ip) =>
              setServer((prev) => (prev ? { ...prev, ip_address: ip } : prev))
            }
          />
        ))}

      {tab === "settings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleRename} className="glass rounded-2xl border border-white/[0.08] p-6 space-y-4">
            <h3 className="text-white font-semibold">Rename Hostname</h3>
            <input
              type="text"
              value={newHostname}
              onChange={(e) => setNewHostname(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white font-mono outline-none focus:border-indigo-500/50"
            />
            <button
              type="submit"
              disabled={actionBusy}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              Save Hostname
            </button>
          </form>

          <div className="glass rounded-2xl border border-white/[0.08] p-6 space-y-4">
            <h3 className="text-white font-semibold">1-Click OS Reinstall</h3>
            <select
              value={reinstallOs}
              onChange={(e) => setReinstallOs(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
            >
              {["Ubuntu 24.04 LTS", "Ubuntu 22.04 LTS", "Debian 12", "AlmaLinux 9", "Windows Server 2022"].map(
                (o) => (
                  <option key={o} value={o} className="bg-zinc-900">
                    {o}
                  </option>
                )
              )}
            </select>
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => runAction("reinstall", reinstallOs)}
              className="px-4 py-2.5 rounded-xl glass border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-semibold cursor-pointer"
            >
              Reinstall OS
            </button>
          </div>

          <div className="md:col-span-2 glass rounded-2xl border border-rose-500/20 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-rose-400 font-semibold">Destroy VPS Instance</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Permanently terminates this server and deletes all attached NVMe volumes.
              </p>
            </div>
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 hover:bg-rose-500/25 text-rose-400 text-xs font-semibold cursor-pointer"
            >
              <Trash2 size={14} /> Destroy Server
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
