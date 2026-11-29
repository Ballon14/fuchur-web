"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { BroadcastModal } from "@/components/admin/BroadcastModal";
import { useAdminData } from "@/hooks/useAdminData";
import type { ProfileRow } from "@/types/database.types";
import { cn, formatDate } from "@/lib/utils";

export default function AdminCustomersPage() {
  const { loading, forbidden, dbWarning, profiles, setProfiles, servers } = useAdminData();
  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [notifTargetUserId, setNotifTargetUserId] = useState<string | null>(null);

  const handleRoleToggle = async (profile: ProfileRow) => {
    const nextRole = profile.role === "admin" ? "user" : "admin";
    const res = await fetch(`/api/admin/customers/${profile.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (res.ok) {
      const data = await res.json();
      setProfiles((prev) => prev.map((p) => (p.id === profile.id ? data.profile : p)));
      setNotice(`Role untuk ${profile.full_name || profile.id} diubah ke '${nextRole}'.`);
    }
  };

  const q = searchTerm.toLowerCase().trim();
  const filteredProfiles = profiles.filter(
    (p) =>
      !q ||
      (p.full_name ?? "").toLowerCase().includes(q) ||
      (p.company ?? "").toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
  );

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Customers CRM"
      subtitle={`Direktori customer terdaftar (${profiles.length} total akun).`}
      rightSlot={
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama, perusahaan, ID..."
            className="w-full bg-black/45 border border-cyan-500/25 focus:border-cyan-400/60 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
        </div>
      }
    >
      <div className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Perusahaan</th>
              <th className="px-5 py-3.5">VPS Dimiliki</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Bergabung</th>
              <th className="px-5 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filteredProfiles.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-12 text-center text-sm text-zinc-500">
                  Belum ada profil customer tersimpan di Supabase.
                </td>
              </tr>
            ) : (
              filteredProfiles.map((prof) => {
                const ownedCount = servers.filter((s) => s.user_id === prof.id).length;
                return (
                  <tr key={prof.id} className="text-xs hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                          {(prof.full_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{prof.full_name ?? "Cloud Customer"}</p>
                          <p className="font-mono text-[10px] text-zinc-500">{prof.id.slice(0, 14)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-400">{prof.company ?? "-"}</td>
                    <td className="px-5 py-4 font-mono text-cyan-300">{ownedCount} VPS</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase",
                          prof.role === "admin"
                            ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                            : "bg-white/5 text-zinc-400"
                        )}
                      >
                        {prof.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500">{formatDate(prof.created_at)}</td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setNotifTargetUserId(prof.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-cyan-500/20 text-zinc-300 hover:text-cyan-300 cursor-pointer"
                      >
                        Notifikasi
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRoleToggle(prof)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-indigo-500/20 text-zinc-300 hover:text-indigo-300 cursor-pointer"
                      >
                        {prof.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                      </button>
                    </td>
                  </tr>
                );
              })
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
