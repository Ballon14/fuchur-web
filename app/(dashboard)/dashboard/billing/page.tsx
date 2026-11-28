"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Download, Plus, ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";
import type { InvoiceRow, OrderRow } from "@/types/database.types";
import { formatDate, formatPrice } from "@/lib/utils";

export default function BillingPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { isConfigured } = getSupabaseEnv();
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("invoices").select("*").order("issued_at", { ascending: false }),
    ]).then(([ord, inv]) => {
      setOrders(ord.data ?? []);
      setInvoices(inv.data ?? []);
      setLoading(false);
    });
  }, []);

  const activeOrders = orders.filter((o) => o.status === "active");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Billing</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage your subscriptions and invoices</p>
        </div>
        <Link href="/pricing">
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-4 py-2.5 rounded-xl cursor-pointer text-sm"
          >
            <Plus size={16} />
            Add Plan
          </motion.button>
        </Link>
      </div>

      {/* Subscriptions */}
      {loading ? (
        <div className="glass rounded-2xl border border-white/[0.08] h-32 animate-pulse" />
      ) : activeOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-white/[0.08] p-8"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
              <CreditCard size={22} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-white font-semibold">No Active Subscription</h2>
              <p className="text-zinc-500 text-sm">Subscribe to a VPS plan to get started</p>
            </div>
          </div>

          <Link href="/pricing">
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer text-sm"
            >
              <Plus size={16} />
              Choose a Plan
              <ArrowUpRight size={14} />
            </motion.button>
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeOrders.map((order) => (
            <div
              key={order.id}
              className="glass rounded-2xl border border-indigo-500/25 p-6 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  <span className="text-white font-semibold text-sm">
                    {order.hostname ?? "VPS Subscription"}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 capitalize">
                  {order.billing_cycle} · {order.location_choice ?? "Global"}
                </p>
                {order.current_period_end && (
                  <p className="text-[11px] text-zinc-600 mt-1">
                    Renews {formatDate(order.current_period_end)}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-white">
                  {formatPrice(Number(order.amount))}
                </p>
                <p className="text-[11px] text-zinc-500">
                  /{order.billing_cycle === "yearly" ? "year" : "month"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoices */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Invoices</h2>
        <div className="glass rounded-2xl border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[540px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] text-xs text-zinc-600 uppercase tracking-wider">
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <Download size={24} className="text-zinc-700 mx-auto mb-3" />
                    <p className="text-zinc-500 text-sm">No invoices yet</p>
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-white/[0.04] text-sm">
                    <td className="px-6 py-4 font-mono text-xs text-white">
                      {inv.invoice_number}
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-400">
                      {formatDate(inv.issued_at)}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-white">
                      {formatPrice(Number(inv.amount ?? 0))}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 capitalize">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        <Download size={13} /> Print PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
