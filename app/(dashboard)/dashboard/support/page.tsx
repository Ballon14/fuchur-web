"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  LifeBuoy,
  Plus,
  Send,
  AlertCircle,
  MessageSquare,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { TicketMessageRow, TicketRow } from "@/types/database.types";
import { cn, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

const STATUS_BADGE: Record<string, string> = {
  open: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  in_progress: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  waiting: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  closed: "bg-white/5 text-zinc-400 border-white/10",
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<TicketRow | null>(null);
  const [messages, setMessages] = useState<Record<string, TicketMessageRow[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"technical" | "billing" | "sales" | "general">("technical");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedTicket?.id ?? null;
  }, [selectedTicket]);

  const loadTicketMessages = async (ticket: TicketRow) => {
    setSelectedTicket(ticket);
    setLoadingMsgs(true);
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => ({ ...prev, [ticket.id]: data.messages ?? [] }));
      }
    } catch {
      // non-fatal
    } finally {
      setLoadingMsgs(false);
    }
  };

  const syncTicketsRealtime = useCallback(async () => {
    try {
      const res = await fetch("/api/tickets");
      if (!res.ok) return;
      const data = await res.json();
      const list: TicketRow[] = data.tickets ?? [];
      setTickets(list);

      const currentId = selectedIdRef.current ?? list[0]?.id ?? null;
      if (currentId) {
        const updatedSelected = list.find((t) => t.id === currentId);
        if (updatedSelected) {
          setSelectedTicket(updatedSelected);
        }
        const msgRes = await fetch(`/api/tickets/${currentId}`);
        if (msgRes.ok) {
          const msgData = await msgRes.json();
          setMessages((prev) => ({ ...prev, [currentId]: msgData.messages ?? [] }));
        }
      }
    } catch {
      // non-fatal
    }
  }, []);

  useRealtimeSync({
    scope: "user",
    channels: ["tickets"],
    onSync: syncTicketsRealtime,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/tickets")
      .then((res) => (res.ok ? res.json() : { tickets: [] }))
      .then(async (data) => {
        if (cancelled) return;
        const list: TicketRow[] = data.tickets ?? [];
        setTickets(list);
        if (data.warning) setError(data.warning);
        setLoading(false);

        if (list.length > 0) {
          setSelectedTicket(list[0]);
          const msgRes = await fetch(`/api/tickets/${list[0].id}`);
          if (!cancelled && msgRes.ok) {
            const msgData = await msgRes.json();
            setMessages((prev) => ({ ...prev, [list[0].id]: msgData.messages ?? [] }));
          }
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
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
        toast.success("Tiket support berhasil dibuat. Tim engineer kami akan segera merespons.");
        await loadTicketMessages(data.ticket);
      } else {
        toast.error(data.error || "Gagal membuat tiket support.");
      }
    } catch {
      toast.error("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => ({
          ...prev,
          [selectedTicket.id]: [...(prev[selectedTicket.id] ?? []), data.message],
        }));
        if (data.ticket) {
          setSelectedTicket(data.ticket);
          setTickets((prev) => prev.map((t) => (t.id === data.ticket.id ? data.ticket : t)));
        }
        setReplyText("");
        toast.success("Balasan berhasil dikirim.");
      } else {
        toast.error(data.error ?? "Gagal mengirim balasan.");
      }
    } catch {
      toast.error("Network error saat mengirim balasan.");
    } finally {
      setSendingReply(false);
    }
  };

  const activeMsgs = selectedTicket ? messages[selectedTicket.id] ?? [] : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Support Tickets</h1>
          <p className="text-zinc-500 text-sm mt-1">
            24/7 engineering support — klik tiket untuk melihat balasan admin
          </p>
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
              placeholder="Contoh: Butuh bantuan setup firewall di VPS Purworejo"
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
              placeholder="Jelaskan kendala atau permintaan Anda secara detail..."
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left pane: Ticket list */}
          <div className="lg:col-span-5 glass rounded-2xl border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.02]">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                {tickets.length} Tiket Anda
              </p>
            </div>
            <div className="divide-y divide-white/[0.05] max-h-[540px] overflow-y-auto">
              {tickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => loadTicketMessages(t)}
                    className={cn(
                      "w-full text-left px-5 py-4 transition-colors cursor-pointer",
                      isSelected
                        ? "bg-indigo-600/15 border-l-2 border-l-indigo-400"
                        : "hover:bg-white/[0.02] border-l-2 border-l-transparent"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="text-white font-semibold text-sm line-clamp-1">{t.title}</h3>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize shrink-0",
                          STATUS_BADGE[t.status] ?? STATUS_BADGE.closed
                        )}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 flex items-center gap-2 capitalize">
                      <span>{t.category ?? "general"}</span>
                      <span>·</span>
                      <span>{t.priority}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={10} /> {formatDate(t.created_at)}
                      </span>
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right pane: Conversation thread */}
          <div className="lg:col-span-7 glass rounded-2xl border border-white/[0.08] flex flex-col min-h-[480px]">
            {!selectedTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8">
                <MessageSquare size={32} className="mb-2 text-zinc-700" />
                <p className="text-sm">Pilih tiket di sebelah kiri untuk melihat percakapan.</p>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] rounded-t-2xl">
                  <div>
                    <h2 className="text-sm font-bold text-white">{selectedTicket.title}</h2>
                    <p className="text-xs text-zinc-500 capitalize mt-0.5">
                      {selectedTicket.category ?? "general"} · Priority {selectedTicket.priority}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-semibold border capitalize",
                      STATUS_BADGE[selectedTicket.status] ?? STATUS_BADGE.closed
                    )}
                  >
                    {selectedTicket.status.replace("_", " ")}
                  </span>
                </div>

                <div className="flex-1 px-6 py-4 space-y-3 max-h-80 overflow-y-auto">
                  {loadingMsgs ? (
                    <p className="text-xs text-zinc-500 text-center py-8">Memuat percakapan...</p>
                  ) : activeMsgs.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-8">
                      Belum ada balasan di tiket ini.
                    </p>
                  ) : (
                    activeMsgs.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          "p-3.5 rounded-xl text-xs border",
                          m.is_staff
                            ? "bg-emerald-500/10 border-emerald-500/25 mr-6"
                            : "bg-indigo-500/10 border-indigo-500/25 ml-6"
                        )}
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider",
                              m.is_staff ? "text-emerald-400" : "text-indigo-300"
                            )}
                          >
                            {m.is_staff && <ShieldCheck size={11} />}
                            {m.is_staff ? "Admin / Staff Engineer" : "Anda"}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {formatDate(m.created_at)}
                          </span>
                        </div>
                        <p className="text-zinc-200 leading-relaxed whitespace-pre-wrap">
                          {m.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {selectedTicket.status !== "closed" && (
                  <form
                    onSubmit={handleReplySubmit}
                    className="px-6 py-4 border-t border-white/[0.06] space-y-3"
                  >
                    <textarea
                      rows={3}
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Tulis balasan untuk tim support..."
                      className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={sendingReply}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-50"
                      >
                        <Send size={13} />
                        {sendingReply ? "Mengirim..." : "Kirim Balasan"}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
