"use client";

import { useState } from "react";
import { CreditCard, Search } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { useAdminData } from "@/hooks/useAdminData";
import type { OrderRow } from "@/types/database.types";
import { cn, formatDate, formatPrice, getStatusBg, getStatusColor } from "@/lib/utils";

const STATUS_FILTERS = ["all", "active", "processing", "pending", "suspended", "cancelled"] as const;

export default function AdminOrdersPage() {
  const { loading, forbidden, dbWarning, orders, setOrders } = useAdminData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [notice, setNotice] = useState<string | null>(null);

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
      setNotice(`Status order diubah ke '${status}'.`);
    }
  };

  const q = searchTerm.toLowerCase().trim();
  const filteredOrders = orders.filter((o) => {
    const matchQuery =
      !q || (o.hostname ?? "").toLowerCase().includes(q) || o.status.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const countByStatus = (st: string) =>
    st === "all" ? orders.length : orders.filter((o) => o.status === st).length;

  const totalRevenue = orders
    .filter((o) => o.status === "active" || o.status === "processing")
    .reduce((sum, o) => sum + Number(o.amount ?? 0), 0);

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Orders & Revenue"
      subtitle={`Pantau dan kelola seluruh transaksi VPS — ${orders.length} total order.`}
      rightSlot={
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-sm font-semibold text-emerald-400">
            {formatPrice(totalRevenue)}
            <span className="text-xs text-emerald-600 font-normal ml-1">total aktif</span>
          </div>
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari hostname atau status..."
              className="w-64 bg-[#1a2234] border border-white/[0.1] focus:border-indigo-500/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none transition-all"
            />
          </div>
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
                : "bg-[#1a2234] border border-white/[0.08] text-gray-400 hover:text-white hover:border-white/[0.14]"
            )}
          >
            {st}
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-bold",
                statusFilter === st ? "bg-white/20 text-white" : "bg-white/[0.06] text-gray-500"
              )}
            >
              {countByStatus(st)}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/[0.08] overflow-hidden shadow-sm">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-[#1a2234] border-b border-white/[0.08]">
            <tr>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Hostname</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Siklus</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Nominal IDR</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Tanggal</th>
              <th className="px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Ubah Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] bg-[#111827]">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <CreditCard size={32} className="mx-auto mb-3 text-gray-700" />
                  <p className="text-sm font-medium text-gray-500">Belum ada order ditemukan</p>
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-white">
                      {ord.hostname ?? ord.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-gray-500 capitalize mt-0.5">
                      {ord.location_choice ?? "Global"}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300 capitalize">{ord.billing_cycle}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-emerald-400">
                      {formatPrice(Number(ord.amount))}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
                        getStatusBg(ord.status),
                        getStatusColor(ord.status)
                      )}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDate(ord.created_at)}</td>
                  <td className="px-6 py-4 text-right">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        handleOrderStatusChange(ord.id, e.target.value as OrderRow["status"])
                      }
                      className="bg-[#1a2234] border border-white/[0.1] hover:border-white/[0.18] rounded-lg px-3 py-1.5 text-xs text-gray-300 outline-none cursor-pointer transition-colors"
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
    </AdminGuardShell>
  );
}
