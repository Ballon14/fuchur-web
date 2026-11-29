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
  Search,
  Activity,
  MessageSquare,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type {
  OrderRow,
  PlanRow,
  ProfileRow,
  ServerRow,
  TicketMessageRow,
  TicketRow,
} from "@/types/database.types";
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
  const [searchTerm, setSearchTerm] = useState("");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);

  const [replyTicketId, setReplyTicketId] = useState<string | null>(null);
  const [ticketMessages, setTicketMessages] = useState<Record<string, TicketMessageRow[]>>({});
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
    setSearchTerm("");
    router.push(tab === "overview" ? "/admin" : `/admin?tab=${tab}`);
  };

  const openTicketConversation = async (ticket: TicketRow) => {
    if (replyTicketId === ticket.id) {
      setReplyTicketId(null);
      return;
    }
    setReplyTicketId(ticket.id);
    setReplyStatus(ticket.status);

    const res = await fetch(`/api/admin/tickets/${ticket.id}`);
    if (res.ok) {
      const data = await res.json();
      setTicketMessages((prev) => ({ ...prev, [ticket.id]: data.messages ?? [] }));
    }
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
      if (replyText.trim()) {
        const msgRes = await fetch(`/api/admin/tickets/${ticketId}`);
        if (msgRes.ok) {
          const msgData = await msgRes.json();
          setTicketMessages((prev) => ({ ...prev, [ticketId]: msgData.messages ?? [] }));
        }
      }
      setReplyText("");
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

  // Build plan distribution chart data
  const serverStatusChartData = [
    { name: "Running", count: servers.filter((s) => s.status === "running").length },
    { name: "Provisioning", count: servers.filter((s) => s.status === "provisioning").length },
    { name: "Stopped", count: servers.filter((s) => s.status === "stopped").length },
    { name: "Suspended", count: servers.filter((s) => s.status === "suspended").length },
  ];

  const q = searchTerm.toLowerCase().trim();
  const filteredServers = servers.filter(
    (s) =>
      !q ||
      s.hostname.toLowerCase().includes(q) ||
      (s.ip_address ?? "").includes(q) ||
      (s.location ?? "").toLowerCase().includes(q)
  );
  const filteredOrders = orders.filter(
    (o) =>
      !q ||
      (o.hostname ?? "").toLowerCase().includes(q) ||
      o.status.toLowerCase().includes(q)
  );
  const filteredTickets = tickets.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.category ?? "").toLowerCase().includes(q)
  );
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
      <div className="rounded-2xl bg-gradient-to-r from-[#071326] via-[#09182c] to-[#071120] border border-cyan-500/20 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.4)]">
            <ShieldCheck size={24} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                FuchurCloud Operations NOC
              </h1>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                LIVE
              </span>
            </div>
            <p className="text-zinc-400 text-xs mt-1">
              Pusat kendali seluruh node VPS, transaksi Rupiah, tiket support, dan katalog paket.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter hostname, order, tiket..."
            className="w-full bg-black/40 border border-cyan-500/20 focus:border-cyan-400/60 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none"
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
              className={cn("rounded-2xl bg-[#070d1a] border p-5 flex items-center justify-between", accent)}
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

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-white/[0.06] pb-3 overflow-x-auto">
        {[
          { id: "overview" as const, label: "NOC Overview", icon: Activity },
          { id: "servers" as const, label: `VPS Servers (${servers.length})`, icon: Server },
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

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Fleet Distribution Chart */}
          <div className="lg:col-span-5 rounded-2xl bg-[#070d1a] border border-white/[0.08] p-6">
            <h2 className="text-sm font-semibold text-white mb-1">Distribusi Status Fleet VPS</h2>
            <p className="text-xs text-zinc-500 mb-5">Ringkasan kesehatan node seluruh pelanggan</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serverStatusChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#71717a" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#090f1d",
                      border: "1px solid rgba(6,182,212,0.3)",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="count" name="Jumlah VPS" fill="#06b6d4" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Latest Orders + Tickets */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Transaksi Terbaru</h2>
                <button onClick={() => setTab("orders")} className="text-xs text-cyan-400 cursor-pointer">
                  Semua →
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-xs text-zinc-500 py-8 text-center">Belum ada transaksi masuk.</p>
              ) : (
                orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{o.hostname ?? "VPS Order"}</p>
                      <p className="text-zinc-500 capitalize">{o.billing_cycle} · {o.location_choice ?? "Global"}</p>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="font-semibold text-emerald-400">{formatPrice(Number(o.amount))}</p>
                      <p className="text-[10px] text-zinc-500 capitalize">{o.status}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Antrean Tiket</h2>
                <button onClick={() => setTab("tickets")} className="text-xs text-cyan-400 cursor-pointer">
                  Buka Desk →
                </button>
              </div>
              {tickets.length === 0 ? (
                <p className="text-xs text-zinc-500 py-8 text-center">Tidak ada tiket aktif saat ini.</p>
              ) : (
                tickets.slice(0, 5).map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{t.title}</p>
                      <p className="text-zinc-500 capitalize">{t.category ?? "general"} · {t.priority}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 capitalize shrink-0 ml-2 text-[11px]">
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Servers Tab */}
      {activeTab === "servers" && (
        <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
                <th className="px-5 py-3.5">Hostname</th>
                <th className="px-5 py-3.5">IP Address</th>
                <th className="px-5 py-3.5">Specs / Region</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Ubah Status</th>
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
        <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
                <th className="px-5 py-3.5">Hostname</th>
                <th className="px-5 py-3.5">Cycle</th>
                <th className="px-5 py-3.5">Total Bayar</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-sm text-zinc-500">
                    Belum ada order ditemukan.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.id} className="text-xs hover:bg-white/[0.02]">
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
          {filteredTickets.length === 0 ? (
            <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] p-12 text-center text-sm text-zinc-500">
              Belum ada tiket support ditemukan.
            </div>
          ) : (
            filteredTickets.map((t) => {
              const msgs = ticketMessages[t.id] ?? [];
              const isExpanded = replyTicketId === t.id;
              return (
                <div key={t.id} className="rounded-2xl bg-[#070d1a] border border-white/[0.08] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-white">{t.title}</h3>
                      <p className="text-xs text-zinc-500 mt-0.5 capitalize">
                        {t.category ?? "general"} · Priority: {t.priority} · {formatDate(t.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-full text-xs bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 capitalize">
                        {t.status.replace("_", " ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => openTicketConversation(t)}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white cursor-pointer"
                      >
                        <MessageSquare size={13} />
                        {isExpanded ? "Tutup" : "Buka & Balas"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-white/[0.06] space-y-4">
                      {msgs.length > 0 && (
                        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                          {msgs.map((m) => (
                            <div
                              key={m.id}
                              className={cn(
                                "p-3 rounded-xl text-xs border",
                                m.is_staff
                                  ? "bg-cyan-500/10 border-cyan-500/25 ml-6"
                                  : "bg-white/[0.03] border-white/[0.06] mr-6"
                              )}
                            >
                              <div className="flex justify-between text-[10px] mb-1">
                                <span className={m.is_staff ? "text-cyan-300 font-bold" : "text-zinc-400 font-semibold"}>
                                  {m.is_staff ? "STAFF ENGINEER" : "CUSTOMER"}
                                </span>
                                <span className="text-zinc-600">{formatDate(m.created_at)}</span>
                              </div>
                              <p className="text-zinc-200 whitespace-pre-wrap">{m.content}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <form onSubmit={(e) => handleTicketReply(e, t.id)} className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="text-xs text-zinc-400">Status Tiket:</label>
                          <select
                            value={replyStatus}
                            onChange={(e) => setReplyStatus(e.target.value as TicketRow["status"])}
                            className="bg-[#091223] border border-cyan-500/25 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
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
                          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:opacity-90 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                        >
                          <Send size={13} /> Kirim Balasan
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })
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
              <div key={p.id} className="rounded-2xl bg-[#070d1a] border border-white/[0.08] p-5 space-y-4">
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
                  className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white text-xs font-semibold py-2.5 rounded-xl cursor-pointer"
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
        <div className="rounded-2xl bg-[#070d1a] border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase">
                <th className="px-5 py-3.5">User ID</th>
                <th className="px-5 py-3.5">Nama</th>
                <th className="px-5 py-3.5">Perusahaan</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Bergabung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-sm text-zinc-500">
                    Belum ada profil customer tersimpan di Supabase.
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((prof) => (
                  <tr key={prof.id} className="text-xs hover:bg-white/[0.02]">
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
