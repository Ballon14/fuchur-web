"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Server,
  CreditCard,
  Users,
  LifeBuoy,
  Layers,
  Send,
  Save,
  Lock,
  AlertTriangle,
} from "lucide-react";
import type { OrderRow, PlanRow, ProfileRow, ServerRow, TicketRow } from "@/types/database.types";
import { cn, formatDate, formatPrice, getStatusBg, getStatusColor } from "@/lib/utils";

interface AdminStats {
  totalRevenue: number;
  activeServers: number;
  totalServers: number;
  totalCustomers: number;
  openTickets: number;
}

type AdminTab = "overview" | "servers" | "orders" | "tickets" | "plans" | "customers";

function AdminConsoleContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = (searchParams.get("tab") as AdminTab) || "overview";

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [dbWarning, setDbWarning] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);

  const [replyTicketId, setReplyTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState<TicketRow["status"]>("in_progress");
  const [notice, setNotice] = useState<string | null>(null);

  const [planEdits, setPlanEdits] = useState<
    Record<string, { price_monthly: string; price_yearly: string; is_active: boolean }>
  >({});

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (res) => {
        if (res.status === 403 || res.status === 401) {
          setForbidden(true);
          setLoading(false);
          return;
        }
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = await res.json();
        setDbWarning(data.dbWarning ?? null);
        setStats(data.stats);
        setServers(data.servers ?? []);
        setOrders(data.orders ?? []);
        setTickets(data.tickets ?? []);
        setProfiles(data.profiles ?? []);
        const loadedPlans: PlanRow[] = data.plans ?? [];
        setPlans(loadedPlans);

        const edits: Record<string, { price_monthly: string; price_yearly: string; is_active: boolean }> = {};
        loadedPlans.forEach((p) => {
          edits[p.id] = {
            price_monthly: String(p.price_monthly),
            price_yearly: String(p.price_yearly ?? ""),
            is_active: p.is_active,
          };
        });
        setPlanEdits(edits);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const setTab = (tab: AdminTab) => {
    router.push(tab === "overview" ? "/admin" : `/admin?tab=${tab}`);
  };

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

  const handleTicketReply = async (e: React.FormEvent, ticketId: string) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch(`/api/admin/tickets/${ticketId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: replyStatus, reply: replyText.trim() || undefined }),
    });
    if (res.ok) {
      const { ticket } = await res.json();
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? ticket : t)));
      setReplyText("");
      setReplyTicketId(null);
      setNotice("Balasan staff & status tiket berhasil disimpan.");
    }
  };

  const handleSavePlan = async (planId: string) => {
    const edit = planEdits[planId];
    if (!edit) return;
    setNotice(null);
    const res = await fetch(`/api/admin/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        price_monthly: Number(edit.price_monthly),
        price_yearly: edit.price_yearly ? Number(edit.price_yearly) : null,
        is_active: edit.is_active,
      }),
    });
    if (res.ok) {
      const { plan } = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === planId ? plan : p)));
      setNotice(`Paket ${plan.name} berhasil diperbarui!`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-56 rounded-xl bg-white/[0.05]" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl glass border border-white/[0.06]" />
          ))}
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="max-w-xl mx-auto mt-10 glass rounded-3xl border border-amber-500/25 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-5">
          <Lock size={26} className="text-amber-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Akses Khusus Admin</h1>
        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          Akun kamu belum memiliki hak akses admin. Tambahkan email kamu di{" "}
          <code className="text-cyan-300">.env</code> (<code className="text-cyan-300">ADMIN_EMAILS=...</code>) atau set Clerk Public Metadata{" "}
          <code className="text-cyan-300">{`{"role": "admin"}`}</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.35)]">
            <ShieldCheck size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">FuchurCloud Admin Console</h1>
            <p className="text-zinc-500 text-sm">
              Kelola infrastruktur VPS, order pelanggan, tiket support, dan katalog harga.
            </p>
          </div>
        </div>
      </div>

      {dbWarning && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold mb-1">Perlu Sinkronisasi Database Supabase</p>
            <p className="text-amber-200/80">{dbWarning}</p>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: CreditCard, label: "Total Revenue", value: formatPrice(stats.totalRevenue), color: "from-emerald-500 to-teal-600" },
            { icon: Server, label: "VPS Aktif / Total", value: `${stats.activeServers} / ${stats.totalServers}`, color: "from-indigo-500 to-violet-600" },
            { icon: Users, label: "Total Customer", value: String(stats.totalCustomers), color: "from-cyan-500 to-blue-600" },
            { icon: LifeBuoy, label: "Open Tickets", value: String(stats.openTickets), color: "from-amber-500 to-orange-600" },
          ].map(({ icon: Icon, label, value, color }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="glass rounded-2xl border border-cyan-500/15 p-5"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                <Icon size={18} className="text-white" />
              </div>
              <p className="text-xs text-zinc-500">{label}</p>
              <p className="text-xl font-bold text-white mt-0.5">{value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
          {notice}
        </div>
      )}

      {/* Quick Tab Bar */}
      <div className="flex gap-2 border-b border-white/[0.06] pb-3 overflow-x-auto">
        {[
          { id: "overview" as const, label: "Overview", icon: ShieldCheck },
          { id: "servers" as const, label: `VPS Servers (${servers.length})`, icon: Server },
          { id: "orders" as const, label: `Orders (${orders.length})`, icon: CreditCard },
          { id: "tickets" as const, label: `Tickets (${tickets.length})`, icon: LifeBuoy },
          { id: "plans" as const, label: `Plans (${plans.length})`, icon: Layers },
          { id: "customers" as const, label: `Customers (${profiles.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              activeTab === id
                ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white"
                : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Overview summary */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass rounded-2xl border border-white/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Order Terbaru</h2>
              <button onClick={() => setTab("orders")} className="text-xs text-cyan-400 cursor-pointer">
                Lihat semua →
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">Belum ada transaksi masuk.</p>
            ) : (
              orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs">
                  <div>
                    <p className="font-semibold text-white">{o.hostname ?? "VPS Order"}</p>
                    <p className="text-zinc-500 capitalize">{o.billing_cycle} · {o.location_choice ?? "Global"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-400">{formatPrice(Number(o.amount))}</p>
                    <p className="text-[11px] text-zinc-500 capitalize">{o.status}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="glass rounded-2xl border border-white/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Tiket Support Terbaru</h2>
              <button onClick={() => setTab("tickets")} className="text-xs text-cyan-400 cursor-pointer">
                Kelola tiket →
              </button>
            </div>
            {tickets.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">Tidak ada tiket aktif saat ini.</p>
            ) : (
              tickets.slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs">
                  <div>
                    <p className="font-semibold text-white">{t.title}</p>
                    <p className="text-zinc-500 capitalize">{t.category ?? "general"} · {t.priority}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 capitalize">
                    {t.status.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Servers Tab */}
      {activeTab === "servers" && (
        <div className="glass rounded-2xl border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-xs text-zinc-500 uppercase">
                <th className="px-5 py-3">Hostname</th>
                <th className="px-5 py-3">IP Address</th>
                <th className="px-5 py-3">Specs / Region</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {servers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-sm text-zinc-500">
                    Belum ada VPS yang di-deploy.
                  </td>
                </tr>
              ) : (
                servers.map((srv) => (
                  <tr key={srv.id} className="text-xs">
                    <td className="px-5 py-4 font-semibold text-white">{srv.hostname}</td>
                    <td className="px-5 py-4 font-mono text-zinc-400">{srv.ip_address ?? "-"}</td>
                    <td className="px-5 py-4 text-zinc-400">
                      {srv.vcpu} vCPU · {srv.ram_gb}GB · {srv.location}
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
                      <select
                        value={srv.status}
                        onChange={(e) =>
                          handleServerStatusChange(srv.id, e.target.value as ServerRow["status"])
                        }
                        className="bg-[#090e1a] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                      >
                        {["running", "stopped", "provisioning", "suspended", "error", "terminated"].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="glass rounded-2xl border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-xs text-zinc-500 uppercase">
                <th className="px-5 py-3">Hostname</th>
                <th className="px-5 py-3">Cycle</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-sm text-zinc-500">
                    Belum ada order.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="text-xs">
                    <td className="px-5 py-4 font-semibold text-white">{ord.hostname ?? ord.id.slice(0, 8)}</td>
                    <td className="px-5 py-4 text-zinc-400 capitalize">{ord.billing_cycle}</td>
                    <td className="px-5 py-4 font-semibold text-emerald-400">
                      {formatPrice(Number(ord.amount))}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full border capitalize font-medium",
                          getStatusBg(ord.status),
                          getStatusColor(ord.status)
                        )}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500">{formatDate(ord.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === "tickets" && (
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="glass rounded-2xl border border-white/[0.08] p-10 text-center text-sm text-zinc-500">
              Belum ada tiket support.
            </div>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="glass rounded-2xl border border-white/[0.08] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{t.title}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5 capitalize">
                      {t.category ?? "general"} · Priority: {t.priority} · {formatDate(t.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-full text-xs bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 capitalize">
                      {t.status.replace("_", " ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTicketId(replyTicketId === t.id ? null : t.id);
                        setReplyStatus(t.status);
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white cursor-pointer"
                    >
                      {replyTicketId === t.id ? "Tutup" : "Balas / Update"}
                    </button>
                  </div>
                </div>

                {replyTicketId === t.id && (
                  <form
                    onSubmit={(e) => handleTicketReply(e, t.id)}
                    className="pt-4 border-t border-white/[0.06] space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs text-zinc-400">Status:</label>
                      <select
                        value={replyStatus}
                        onChange={(e) => setReplyStatus(e.target.value as TicketRow["status"])}
                        className="bg-[#090e1a] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                      >
                        {["open", "in_progress", "waiting", "resolved", "closed"].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Tulis balasan staff untuk pelanggan..."
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-500/50 resize-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                    >
                      <Send size={13} /> Kirim Balasan
                    </button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Plans Tab */}
      {activeTab === "plans" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((p) => {
            const edit = planEdits[p.id];
            if (!edit) return null;
            return (
              <div key={p.id} className="glass rounded-2xl border border-white/[0.08] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-bold">{p.name}</h3>
                    <p className="text-xs text-zinc-500">
                      {p.vcpu} vCPU · {p.ram_gb}GB RAM · {p.storage_gb}GB NVMe
                    </p>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edit.is_active}
                      onChange={(e) =>
                        setPlanEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...edit, is_active: e.target.checked },
                        }))
                      }
                    />
                    Aktif
                  </label>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Harga Bulanan (IDR)</label>
                    <input
                      type="number"
                      value={edit.price_monthly}
                      onChange={(e) =>
                        setPlanEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...edit, price_monthly: e.target.value },
                        }))
                      }
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Harga Tahunan (IDR)</label>
                    <input
                      type="number"
                      value={edit.price_yearly}
                      onChange={(e) =>
                        setPlanEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...edit, price_yearly: e.target.value },
                        }))
                      }
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSavePlan(p.id)}
                  className="w-full flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold py-2.5 rounded-xl cursor-pointer"
                >
                  <Save size={13} /> Simpan Perubahan
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === "customers" && (
        <div className="glass rounded-2xl border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-xs text-zinc-500 uppercase">
                <th className="px-5 py-3">User ID</th>
                <th className="px-5 py-3">Nama</th>
                <th className="px-5 py-3">Perusahaan</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Bergabung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {profiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-sm text-zinc-500">
                    Belum ada profil customer tersimpan di Supabase.
                  </td>
                </tr>
              ) : (
                profiles.map((prof) => (
                  <tr key={prof.id} className="text-xs">
                    <td className="px-5 py-4 font-mono text-zinc-400">{prof.id.slice(0, 14)}...</td>
                    <td className="px-5 py-4 font-semibold text-white">{prof.full_name ?? "-"}</td>
                    <td className="px-5 py-4 text-zinc-400">{prof.company ?? "-"}</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase",
                          prof.role === "admin"
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-white/5 text-zinc-400"
                        )}
                      >
                        {prof.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500">{formatDate(prof.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Loading Admin Console...</div>}>
      <AdminConsoleContent />
    </Suspense>
  );
}
