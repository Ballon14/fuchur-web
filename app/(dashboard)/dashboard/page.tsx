"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Server, CreditCard, LifeBuoy, TrendingUp, ArrowUpRight, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { ServerRow, OrderRow, TicketRow, InvoiceRow } from "@/types/database.types";
import { ServerCard } from "@/components/dashboard/ServerCard";
import { ActivityFeed, type ActivityItem } from "@/components/dashboard/ActivityFeed";
import { formatPrice } from "@/lib/utils";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forceCustomerView = searchParams.get("view") === "customer";

  const [servers, setServers] = useState<ServerRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(() => {
    fetch("/api/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setServers(data.servers ?? []);
          setOrders(data.orders ?? []);
          setInvoices(data.invoices ?? []);
          setTickets(data.tickets ?? []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useRealtimeSync({
    scope: "user",
    channels: ["servers", "orders", "invoices", "tickets"],
    onSync: fetchOverview,
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((profileData) => {
        if (profileData?.isAdmin) {
          setIsAdmin(true);
          if (!forceCustomerView) {
            router.replace("/admin");
            return;
          }
        }
      })
      .catch(() => {});

    fetchOverview();
  }, [forceCustomerView, router, fetchOverview]);

  const activeServers = servers.filter((s) => s.status === "running").length;
  const monthlySpend = orders
    .filter((o) => o.status === "active")
    .reduce((acc, o) => acc + (o.billing_cycle === "yearly" ? Number(o.amount) / 12 : Number(o.amount)), 0);
  const openTickets = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length;

  const activityItems: ActivityItem[] = [
    ...servers.slice(0, 3).map((s) => ({
      id: `srv-${s.id}`,
      type: "server" as const,
      title: `VPS ${s.hostname} is ${s.status}`,
      subtitle: `${s.location ?? "Global"} · ${s.ip_address ?? "Allocating IP"}`,
      timestamp: s.created_at,
    })),
    ...invoices.slice(0, 2).map((inv) => ({
      id: `inv-${inv.id}`,
      type: "invoice" as const,
      title: `Invoice ${inv.invoice_number} (${inv.status})`,
      subtitle: formatPrice(Number(inv.amount ?? 0)),
      timestamp: inv.issued_at,
    })),
    ...tickets.slice(0, 2).map((t) => ({
      id: `tkt-${t.id}`,
      type: "ticket" as const,
      title: `Ticket: ${t.title}`,
      subtitle: `${t.category ?? "general"} · ${t.status}`,
      timestamp: t.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const statCards = [
    {
      icon: Server,
      label: "Active Servers",
      value: String(activeServers),
      color: "from-indigo-500 to-violet-600",
      glow: "rgba(99,102,241,0.3)",
    },
    {
      icon: CreditCard,
      label: "Monthly Spend",
      value: formatPrice(monthlySpend),
      color: "from-cyan-500 to-blue-600",
      glow: "rgba(6,182,212,0.3)",
    },
    {
      icon: LifeBuoy,
      label: "Open Tickets",
      value: String(openTickets),
      color: "from-emerald-500 to-teal-600",
      glow: "rgba(16,185,129,0.3)",
    },
    {
      icon: TrendingUp,
      label: "Avg. Uptime",
      value: servers.length > 0 ? "99.99%" : "—",
      color: "from-violet-500 to-purple-600",
      glow: "rgba(139,92,246,0.3)",
    },
  ];

  const handleQuickAction = async (id: string, action: "restart" | "stop" | "start") => {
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

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {isAdmin && (
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-cyan-300">
            <ShieldCheck size={16} />
            <span>Anda sedang melihat pratinjau tampilan Customer Dashboard.</span>
          </div>
          <Link
            href="/admin"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
          >
            Kembali ke Admin Console →
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Overview</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Welcome back! Here&apos;s your infrastructure at a glance.
          </p>
        </div>
        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus size={16} /> Deploy New VPS
          </motion.button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, color, glow }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -2, boxShadow: `0 0 30px ${glow}` }}
            className="glass rounded-2xl border border-white/[0.08] p-5 transition-all duration-300"
          >
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}
              style={{ boxShadow: `0 0 15px ${glow}` }}
            >
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-zinc-500 text-xs mb-1">{label}</p>
            <p className="text-2xl font-bold text-white">{loading ? "..." : value}</p>
          </motion.div>
        ))}
      </div>

      {!loading && servers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-white/[0.08] p-16 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
            <Server size={28} className="text-indigo-400" />
          </div>
          <h3 className="text-white font-bold text-lg mb-2">No servers yet</h3>
          <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
            Deploy your first VPS server in under 60 seconds. Choose from 5 plans
            and 170+ global locations.
          </p>
          <Link href="/pricing">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-6 py-3 rounded-xl cursor-pointer"
            >
              <Plus size={18} />
              Deploy Your First VPS
              <ArrowUpRight size={16} />
            </motion.button>
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-white font-semibold">Your VPS Instances</h2>
              <Link
                href="/dashboard/servers"
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                View all <ArrowUpRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {servers.slice(0, 4).map((server) => (
                <ServerCard key={server.id} server={server} onAction={handleQuickAction} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <ActivityFeed items={activityItems} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-zinc-500">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
