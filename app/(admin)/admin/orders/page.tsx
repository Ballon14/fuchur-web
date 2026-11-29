"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { useAdminData } from "@/hooks/useAdminData";
import type { OrderRow } from "@/types/database.types";
import { cn, formatDate, formatPrice, getStatusBg, getStatusColor } from "@/lib/utils";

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
      setNotice(`Status order diubah ke '${status}' & notifikasi terkirim ke customer.`);
    }
  };

  const q = searchTerm.toLowerCase().trim();
  const filteredOrders = orders.filter((o) => {
    const matchQuery =
      !q || (o.hostname ?? "").toLowerCase().includes(q) || o.status.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchQuery && matchStatus;
  });

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Orders & Revenue"
      subtitle={`Pantau dan kelola seluruh transaksi VPS (${orders.length} total order).`}
      rightSlot={
        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari hostname atau status..."
            className="w-full bg-black/45 border border-cyan-500/25 focus:border-cyan-400/60 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
        </div>
      }
    >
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
    </AdminGuardShell>
  );
}
