"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LifeBuoy, Plus, Send, CheckCircle2, AlertCircle } from "lucide-react";
import type { TicketRow } from "@/types/database.types";
import { formatDate } from "@/lib/utils";

export default function SupportPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"technical" | "billing" | "sales" | "general">("technical");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/tickets")
      .then((res) => (res.ok ? res.json() : { tickets: [] }))
      .then((data) => {
        setTickets(data.tickets ?? []);
        if (data.warning) setError(data.warning);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, priority, message }),
      });

      const data = await res.json();
      if (res.ok && data.ticket) {
        setTickets((prev) => [data.ticket, ...prev]);
        setTitle("");
        setMessage("");
        setShowForm(false);
        setSuccess("Tiket support berhasil dibuat. Tim engineer kami akan segera merespons.");
      } else {
        setError(data.error || "Gagal membuat tiket support.");
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Support Tickets</h1>
          <p className="text-zinc-500 text-sm mt-1">24/7 engineering support — avg response under 5 mins</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "New Ticket"}
        </motion.button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2.5">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="glass rounded-2xl border border-indigo-500/30 p-6 space-y-4"
        >
          <h2 className="text-white font-semibold">Open Support Ticket</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              >
                <option value="technical" className="bg-zinc-900">Technical Support</option>
                <option value="billing" className="bg-zinc-900">Billing</option>
                <option value="sales" className="bg-zinc-900">Sales / Upgrades</option>
                <option value="general" className="bg-zinc-900">General</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              >
                <option value="low" className="bg-zinc-900">Low</option>
                <option value="medium" className="bg-zinc-900">Medium</option>
                <option value="high" className="bg-zinc-900">High</option>
                <option value="critical" className="bg-zinc-900">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Subject</label>
            <input
              required
              minLength={4}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Need BGP peering setup on Singapore VPS"
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Description</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the issue or request in detail..."
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold px-5 py-3 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <Send size={14} /> {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
        </motion.form>
      )}

      {loading ? (
        <div className="glass rounded-2xl h-40 animate-pulse" />
      ) : tickets.length === 0 ? (
        <div className="glass rounded-2xl border border-white/[0.08] p-14 text-center">
          <LifeBuoy size={32} className="text-indigo-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-1">No support tickets yet</h3>
          <p className="text-zinc-500 text-sm">
            Everything looks healthy! Click &ldquo;New Ticket&rdquo; anytime you need assistance.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="glass rounded-2xl border border-white/[0.08] p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-white font-semibold text-sm">{t.title}</h3>
                <p className="text-xs text-zinc-500 mt-1 capitalize">
                  {t.category ?? "general"} · Priority: {t.priority} · Opened {formatDate(t.created_at)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 capitalize">
                {t.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
