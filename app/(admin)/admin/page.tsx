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
  Save,
  Lock,
  AlertTriangle,
  Search,
  Activity,
  Copy,
  Check,
  Bell,
} from "lucide-react";
import type { OrderRow, PlanRow, ProfileRow, ServerRow, TicketRow } from "@/types/database.types";
import { cn, formatDate, formatPrice, getStatusBg, getStatusColor } from "@/lib/utils";
import { AdminOverviewView } from "@/components/admin/AdminOverviewView";
import { AdminTicketsView } from "@/components/admin/AdminTicketsView";
import { BroadcastModal } from "@/components/admin/BroadcastModal";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const [notifTargetUserId, setNotifTargetUserId] = useState<string | null>(null);

  const [planEdits, setPlanEdits] = useState<
    Record<
      string,
      {
        price_monthly: string;
        price_yearly: string;
        badge: string;
        is_active: boolean;
        is_featured: boolean;
      }
    >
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

        const edits: typeof planEdits = {};
        loadedPlans.forEach((p) => {
          edits[p.id] = {
            price_monthly: String(p.price_monthly),
            price_yearly: String(p.price_yearly ?? ""),
            badge: p.badge ?? "",
            is_active: p.is_active,
            is_featured: p.is_featured,
          };
        });
        setPlanEdits(edits);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const setTab = (tab: AdminTab) => {
    setSearchTerm("");
    setStatusFilter("all");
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

  const handleOrderStatusChange = async (orderId: string, status: OrderRow["status"]) => {
    setNotice(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { order } = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
      setNotice(`Status order diubah ke '${status}' & notifikasi terkirim ke customer.`);
    }
  };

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
        badge: edit.badge.trim() || null,
        is_active: edit.is_active,
        is_featured: edit.is_featured,
      }),
    });
    if (res.ok) {
      const { plan } = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === planId ? plan : p)));
      setNotice(`Paket ${plan.name} berhasil diperbarui!`);
    }
  };

  const copyText = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-white/[0.04]" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white/[0.04]" />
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

  const filteredOrders = orders.filter((o) => {
    const matchQuery =
      !q ||
      (o.hostname ?? "").toLowerCase().includes(q) ||
      o.status.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const filteredProfiles = profiles.filter(
    (p) =>
      !q ||
      (p.full_name ?? "").toLowerCase().includes(q) ||
      (p.company ?? "").toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Executive NOC Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#061428] via-[#081a30] to-[#061220] border border-cyan-500/25 p-6 flex flex-wrap items-center justify-between gap-4 shadow-[0_0_50px_rgba(6,182,212,0.08)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.4)]">
            <ShieldCheck size={24} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                FuchurCloud Operations NOC
              </h1>
              <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                SYSTEMS NOMINAL
              </span>
            </div>
            <p className="text-zinc-400 text-xs mt-1">
              Pantau revenue Rupiah, kelola fleet VPS, antrean tiket support, dan CRM pelanggan.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari hostname, IP, customer..."
            className="w-full bg-black/45 border border-cyan-500/25 focus:border-cyan-400/60 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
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

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: CreditCard, label: "Total Revenue (IDR)", value: formatPrice(stats.totalRevenue), accent: "border-emerald-500/25 text-emerald-400" },
            { icon: Server, label: "Node VPS Aktif", value: `${stats.activeServers} / ${stats.totalServers}`, accent: "border-cyan-500/25 text-cyan-400" },
            { icon: Users, label: "Customer Terdaftar", value: String(stats.totalCustomers), accent: "border-indigo-500/25 text-indigo-400" },
            { icon: LifeBuoy, label: "Antrean Tiket Aktif", value: String(stats.openTickets), accent: "border-amber-500/25 text-amber-400" },
          ].map(({ icon: Icon, label, value, accent }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn("rounded-2xl bg-[#070d1a]/90 border p-5 flex items-center justify-between", accent)}
            >
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">{label}</p>
                <p className="text-2xl font-bold text-white mt-1.5">{value}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                <Icon size={20} />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/[0.06] pb-3 overflow-x-auto">
        {[
          { id: "overview" as const, label: "Executive NOC", icon: Activity },
          { id: "servers" as const, label: `VPS Fleet (${servers.length})`, icon: Server },
          { id: "orders" as const, label: `Orders (${orders.length})`, icon: CreditCard },
          { id: "tickets" as const, label: `Ticket Desk (${tickets.length})`, icon: LifeBuoy },
          { id: "plans" as const, label: `Plans (${plans.length})`, icon: Layers },
          { id: "customers" as const, label: `Customers (${profiles.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              activeTab === id
                ? "bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Views */}
      {activeTab === "overview" && (
        <AdminOverviewView
          servers={servers}
          orders={orders}
          tickets={tickets}
          onNavigateTab={(t) => setTab(t)}
        />
      )}

      {activeTab === "servers" && (
        <div className="space-y-4">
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
                          onClick={() => srv.ip_address && copyText(srv.id, srv.ip_address)}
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
        </div>
      )}

      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["all", "active", "processing", "pending", "suspended", "cancelled"].map((st) => (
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
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
                  <th className="px-5 py-3.5">Hostname</th>
                  <th className="px-5 py-3.5">Cycle</th>
                  <th className="px-5 py-3.5">Total Bayar</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5 text-right">Ubah Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-sm text-zinc-500">
                      Belum ada order ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="text-xs hover:bg-white/[0.02]">
                      <td className="px-5 py-4 font-semibold text-white">
                        {ord.hostname ?? ord.id.slice(0, 8)}
                      </td>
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
                      <td className="px-5 py-4 text-right">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            handleOrderStatusChange(ord.id, e.target.value as OrderRow["status"])
                          }
                          className="bg-[#091223] border border-cyan-500/25 rounded-lg px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
                        >
                          {["pending", "processing", "active", "suspended", "cancelled", "refunded"].map(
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
        </div>
      )}

      {activeTab === "tickets" && (
        <AdminTicketsView
          tickets={tickets}
          onTicketUpdated={(updated) =>
            setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
          }
          onNotice={(msg) => setNotice(msg)}
        />
      )}

      {activeTab === "plans" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((p) => {
            const edit = planEdits[p.id];
            if (!edit) return null;
            return (
              <div
                key={p.id}
                className={cn(
                  "rounded-2xl bg-[#070d1a]/90 border p-5 space-y-4",
                  edit.is_featured ? "border-cyan-500/40" : "border-white/[0.08]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-white font-bold text-base">{p.name}</h3>
                    <p className="text-xs text-zinc-500">
                      {p.vcpu} vCPU · {p.ram_gb}GB RAM · {p.storage_gb}GB NVMe
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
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
                    <label className="flex items-center gap-1.5 text-[11px] text-cyan-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={edit.is_featured}
                        onChange={(e) =>
                          setPlanEdits((prev) => ({
                            ...prev,
                            [p.id]: { ...edit, is_featured: e.target.checked },
                          }))
                        }
                      />
                      Featured
                    </label>
                  </div>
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
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Badge (opsional)</label>
                    <input
                      type="text"
                      value={edit.badge}
                      placeholder="POPULAR / BEST VALUE"
                      onChange={(e) =>
                        setPlanEdits((prev) => ({
                          ...prev,
                          [p.id]: { ...edit, badge: e.target.value },
                        }))
                      }
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSavePlan(p.id)}
                  className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-semibold py-2.5 rounded-xl cursor-pointer"
                >
                  <Save size={13} /> Simpan Perubahan
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "customers" && (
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
      )}

      <BroadcastModal
        open={Boolean(notifTargetUserId)}
        onClose={() => setNotifTargetUserId(null)}
        profiles={profiles}
        initialTarget={notifTargetUserId ?? "ALL"}
      />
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
