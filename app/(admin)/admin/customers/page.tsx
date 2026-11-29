"use client";

import { useState } from "react";
import { Users, Search, Bell, ShieldCheck, User } from "lucide-react";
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
      setNotice(`Role ${profile.full_name || profile.id} diubah ke '${nextRole}'.`);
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
      subtitle={`Direktori customer terdaftar — ${profiles.length} total akun.`}
      rightSlot={
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama, perusahaan, ID..."
            className="w-72 bg-[#1a2234] border border-white/[0.1] focus:border-indigo-500/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none transition-all"
          />
        </div>
      }
    >
      <div className="rounded-2xl border border-white/[0.08] overflow-hidden shadow-sm">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-[#1a2234] border-b border-white/[0.08]">
            <tr>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Perusahaan</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">VPS</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Bergabung</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] bg-[#111827]">
            {filteredProfiles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <Users size={32} className="mx-auto mb-3 text-gray-700" />
                  <p className="text-sm font-medium text-gray-500">Belum ada customer tersimpan</p>
                  <p className="text-xs text-gray-600 mt-1">Customer akan muncul setelah login pertama kali</p>
                </td>
              </tr>
            ) : (
              filteredProfiles.map((prof) => {
                const ownedCount = servers.filter((s) => s.user_id === prof.id).length;
                const initials = (prof.full_name || "?").charAt(0).toUpperCase();
                const isAdmin = prof.role === "admin";
                return (
                  <tr key={prof.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {prof.full_name ?? "Cloud Customer"}
                          </p>
                          <p className="text-xs font-mono text-gray-600">
                            {prof.id.slice(0, 16)}…
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{prof.company ?? "—"}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-violet-400">
                        {ownedCount}
                        <span className="text-xs text-gray-500 font-normal">VPS</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border",
                          isAdmin
                            ? "bg-violet-500/15 text-violet-300 border-violet-500/25"
                            : "bg-white/[0.05] text-gray-400 border-white/[0.08]"
                        )}
                      >
                        {isAdmin ? <ShieldCheck size={11} /> : <User size={11} />}
                        {prof.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(prof.created_at)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setNotifTargetUserId(prof.id)}
                          title="Kirim Notifikasi"
                          className="p-2 rounded-lg bg-white/[0.04] hover:bg-violet-500/15 text-gray-500 hover:text-violet-400 cursor-pointer transition-all border border-transparent hover:border-violet-500/25"
                        >
                          <Bell size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRoleToggle(prof)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border",
                            isAdmin
                              ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20 hover:border-rose-500/40"
                              : "bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border-indigo-500/20 hover:border-indigo-500/40"
                          )}
                        >
                          {isAdmin ? "→ User" : "→ Admin"}
                        </button>
                      </div>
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
