"use client";

import { useState } from "react";
import { Bell, Check, Copy, Search } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { BroadcastModal } from "@/components/admin/BroadcastModal";
import { useAdminData } from "@/hooks/useAdminData";
import type { ServerRow } from "@/types/database.types";
import { cn, getStatusBg, getStatusColor } from "@/lib/utils";

export default function AdminServersPage() {
  const { loading, forbidden, dbWarning, servers, setServers, profiles } = useAdminData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [notifTargetUserId, setNotifTargetUserId] = useState<string | null>(null);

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
      setNotice(`Status server ${server.hostname} diubah ke '${status}' & notifikasi terkirim ke customer.`);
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

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="All VPS Fleet"
      subtitle={`Kelola seluruh node VPS pelanggan (${servers.length} total instance).`}
      rightSlot={
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari hostname, IP, region..."
            className="w-full bg-black/45 border border-cyan-500/25 focus:border-cyan-400/60 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
        </div>
      }
    >
      <div className="flex flex-wrap gap-2">
        {["all", "running", "stopped", "provisioning", "suspended", "error"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer transition-all",
              statusFilter === st
                ? "bg-cyan-600 text-white"
                : "bg-white/[0.03] border border-white/[0.08] text-zinc-400 hover:text-white"
            )}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
              <th className="px-5 py-3.5">Hostname</th>
              <th className="px-5 py-3.5">IP Address</th>
              <th className="px-5 py-3.5">Specs & Region</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Aksi Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filteredServers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-12 text-center text-sm text-zinc-500">
                  Tidak ada node VPS ditemukan.
                </td>
              </tr>
            ) : (
              filteredServers.map((srv) => (
                <tr key={srv.id} className="text-xs hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-white">{srv.hostname}</p>
                    <p className="text-[11px] text-zinc-500">{srv.os ?? "Ubuntu 24.04"}</p>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => srv.ip_address && copyIp(srv.id, srv.ip_address)}
                      className="inline-flex items-center gap-1.5 font-mono text-zinc-300 hover:text-cyan-400 cursor-pointer"
                    >
                      {srv.ip_address ?? "-"}
                      {srv.ip_address &&
                        (copiedId === srv.id ? (
                          <Check size={12} className="text-emerald-400" />
                        ) : (
                          <Copy size={12} className="text-zinc-600" />
                        ))}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-zinc-400">
                    {srv.vcpu} vCPU · {srv.ram_gb}GB · {srv.storage_gb}GB · {srv.location}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full border capitalize font-medium",
                        getStatusBg(srv.status),
                        getStatusColor(srv.status)
                      )}
                    >
                      {srv.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {srv.user_id && (
                        <button
                          type="button"
                          onClick={() => setNotifTargetUserId(srv.user_id)}
                          title="Kirim Notifikasi ke Pemilik"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-cyan-500/20 text-zinc-400 hover:text-cyan-300 cursor-pointer"
                        >
                          <Bell size={13} />
                        </button>
                      )}
                      <select
                        value={srv.status}
                        onChange={(e) =>
                          handleServerStatusChange(srv.id, e.target.value as ServerRow["status"])
                        }
                        className="bg-[#091223] border border-cyan-500/25 rounded-lg px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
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

      <BroadcastModal
        open={Boolean(notifTargetUserId)}
        onClose={() => setNotifTargetUserId(null)}
        profiles={profiles}
        initialTarget={notifTargetUserId ?? "ALL"}
      />
    </AdminGuardShell>
  );
}
