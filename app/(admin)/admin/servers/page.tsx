"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Check, Copy, Cpu, RefreshCw, Search, Server } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { BroadcastModal } from "@/components/admin/BroadcastModal";
import { useAdminData } from "@/hooks/useAdminData";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { ServerRow } from "@/types/database.types";
import { cn, getStatusBg, getStatusColor } from "@/lib/utils";

const STATUS_FILTERS = ["all", "running", "stopped", "provisioning", "suspended", "error"] as const;

interface ProxmoxVmItem {
  vmid: number;
  name?: string;
  node: string;
  status: string;
  type: string;
  template?: number;
  cpu?: number;
  maxcpu?: number;
  mem?: number;
  maxmem?: number;
}

export default function AdminServersPage() {
  const { loading, forbidden, dbWarning, servers, setServers, profiles } = useAdminData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [notifTargetUserId, setNotifTargetUserId] = useState<string | null>(null);
  const [pveVms, setPveVms] = useState<ProxmoxVmItem[]>([]);
  const [pveLoading, setPveLoading] = useState(false);

  const loadProxmox = useCallback(async () => {
    setPveLoading(true);
    try {
      const res = await fetch("/api/admin/proxmox");
      const data = await res.json();
      if (Array.isArray(data.vms)) setPveVms(data.vms);
    } catch {
      // non-fatal
    } finally {
      setPveLoading(false);
    }
  }, []);

  useRealtimeSync({
    scope: "admin",
    channels: ["servers"],
    enabled: !forbidden,
    onSync: loadProxmox,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/proxmox")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.vms)) setPveVms(data.vms);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleServerStatusChange = async (serverId: string, status: ServerRow["status"]) => {
    setNotice(null);
    const res = await fetch(`/api/admin/servers/${serverId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { server } = await res.json();
      setServers((prev) => prev.map((s) => (s.id === serverId ? server : s)));
      setNotice(`Status server ${server.hostname} diubah ke '${status}'.`);
    }
  };

  const copyIp = (id: string, ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const q = searchTerm.toLowerCase().trim();
  const filteredServers = servers.filter((s) => {
    const matchQuery =
      !q ||
      s.hostname.toLowerCase().includes(q) ||
      (s.ip_address ?? "").includes(q) ||
      (s.location ?? "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || s.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const countByStatus = (st: string) =>
    st === "all" ? servers.length : servers.filter((s) => s.status === st).length;

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="VPS Fleet"
      subtitle={`Kelola seluruh node VPS pelanggan — ${servers.length} total instance.`}
      rightSlot={
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari hostname, IP, region..."
            className="w-full bg-[#1a2234] border border-white/10 focus:border-indigo-500/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none transition-all"
          />
        </div>
      }
    >
      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-all",
              statusFilter === st
                ? "bg-violet-600 text-white shadow-[0_0_12px_rgba(124,58,237,0.3)]"
                : "bg-[#1a2234] border border-white/8 text-gray-400 hover:text-white hover:border-white/14"
            )}
          >
            {st}
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-bold",
                statusFilter === st
                  ? "bg-white/20 text-white"
                  : "bg-white/6 text-gray-500"
              )}
            >
              {countByStatus(st)}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/8 overflow-hidden shadow-sm">
        <table className="w-full min-w-200 text-left">
          <thead className="bg-[#1a2234] border-b border-white/8">
            <tr>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Server
              </th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                IP Address
              </th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Spesifikasi
              </th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-[#111827]">
            {filteredServers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <Server size={32} className="mx-auto mb-3 text-gray-700" />
                  <p className="text-sm font-medium text-gray-500">Tidak ada server ditemukan</p>
                  <p className="text-xs text-gray-600 mt-1">Coba ubah filter atau kata kunci pencarian</p>
                </td>
              </tr>
            ) : (
              filteredServers.map((srv) => (
                <tr key={srv.id} className="hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                        <Server size={14} className="text-violet-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{srv.hostname}</p>
                        <p className="text-xs text-gray-500">{srv.os ?? "Ubuntu 24.04"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => srv.ip_address && copyIp(srv.id, srv.ip_address)}
                      className="inline-flex items-center gap-1.5 font-mono text-sm text-gray-300 hover:text-violet-400 cursor-pointer transition-colors group"
                    >
                      {srv.ip_address ?? "—"}
                      {srv.ip_address &&
                        (copiedId === srv.id ? (
                          <Check size={13} className="text-emerald-400" />
                        ) : (
                          <Copy size={13} className="text-gray-600 group-hover:text-gray-400" />
                        ))}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300">
                      {srv.vcpu} vCPU · {srv.ram_gb}GB RAM · {srv.storage_gb}GB
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">{srv.location ?? "—"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
                        getStatusBg(srv.status),
                        getStatusColor(srv.status)
                      )}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                      {srv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {srv.user_id && (
                        <button
                          type="button"
                          onClick={() => setNotifTargetUserId(srv.user_id)}
                          title="Kirim Notifikasi ke Pemilik"
                          className="p-2 rounded-lg bg-white/4 hover:bg-violet-500/15 text-gray-500 hover:text-violet-400 cursor-pointer transition-all border border-transparent hover:border-violet-500/25"
                        >
                          <Bell size={14} />
                        </button>
                      )}
                      <select
                        value={srv.status}
                        onChange={(e) =>
                          handleServerStatusChange(srv.id, e.target.value as ServerRow["status"])
                        }
                        className="bg-[#1a2234] border border-white/10 hover:border-white/18 rounded-lg px-3 py-1.5 text-xs text-gray-300 outline-none cursor-pointer transition-colors"
                      >
                        {["running", "stopped", "provisioning", "suspended", "error", "terminated"].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Live Proxmox Cluster Inventory */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Cpu size={16} className="text-violet-400" />
              Proxmox Cluster Live Inventory
            </h2>
            <p className="text-xs text-gray-500">
              Data langsung dari cluster Purworejo ({pveVms.filter((v) => v.status === "running").length} running / {pveVms.length} total VM & template)
            </p>
          </div>
          <button
            type="button"
            onClick={loadProxmox}
            disabled={pveLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1a2234] border border-white/10 hover:border-white/20 text-xs font-medium text-gray-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={12} className={pveLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="rounded-2xl border border-white/8 overflow-x-auto shadow-sm">
          <table className="w-full min-w-[740px] text-left">
            <thead className="bg-[#1a2234] border-b border-white/8">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">VMID</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Nama VM</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Node</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">CPU & RAM</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-[#111827]">
              {pveVms
                .filter(
                  (v) =>
                    !q ||
                    (v.name ?? "").toLowerCase().includes(q) ||
                    String(v.vmid).includes(q) ||
                    v.node.toLowerCase().includes(q)
                )
                .sort((a, b) => a.vmid - b.vmid)
                .map((vm) => {
                  const cpuPct = Math.round((vm.cpu ?? 0) * 100);
                  const memUsedGb = ((vm.mem ?? 0) / 1024 ** 3).toFixed(1);
                  const memMaxGb = ((vm.maxmem ?? 0) / 1024 ** 3).toFixed(1);
                  return (
                    <tr key={vm.vmid} className="hover:bg-white/2 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs text-gray-400">{vm.vmid}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {vm.name || `VM ${vm.vmid}`}
                          </span>
                          {vm.template === 1 && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25">
                              Template
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-gray-300">{vm.node}</td>
                      <td className="px-6 py-3.5 text-xs text-gray-300">
                        {vm.maxcpu ?? 1} vCPU ({cpuPct}%) · {memUsedGb}/{memMaxGb} GB
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
                            vm.status === "running"
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                              : "bg-white/5 text-gray-400 border-white/10"
                          )}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                          {vm.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      <BroadcastModal
        open={Boolean(notifTargetUserId)}
        onClose={() => setNotifTargetUserId(null)}
        profiles={profiles}
        initialTarget={notifTargetUserId ?? "ALL"}
      />
    </AdminGuardShell>
  );
}
