"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LifeBuoy, Send, MessageSquare, Clock } from "lucide-react";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import type { TicketMessageRow, TicketRow } from "@/types/database.types";
import { cn, formatDate } from "@/lib/utils";

interface AdminTicketsViewProps {
  tickets: TicketRow[];
  onTicketUpdated: (ticket: TicketRow) => void;
  onNotice: (msg: string) => void;
}

const CANNED_REPLIES = [
  "Halo, tim engineer kami sedang memeriksa node VPS Anda saat ini.",
  "Konfigurasi sudah kami perbaiki. Silakan coba koneksi ulang dan kabari kami hasilnya.",
  "Tiket telah kami tandai selesai. Hubungi kami kembali jika butuh bantuan lanjutan!",
];

const STATUS_FILTERS = ["all", "open", "in_progress", "resolved", "closed"] as const;

const TICKET_STATUS_STYLES: Record<string, string> = {
  open: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  in_progress: "bg-blue-500/15 text-blue-400 border-blue-500/25",
  waiting: "bg-violet-500/15 text-violet-400 border-violet-500/25",
  resolved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
  closed: "bg-white/5 text-gray-400 border-white/8",
};

export function AdminTicketsView({ tickets, onTicketUpdated, onNotice }: AdminTicketsViewProps) {
  const [filter, setFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<TicketRow | null>(tickets[0] ?? null);
  const [messages, setMessages] = useState<Record<string, TicketMessageRow[]>>({});
  const [replyStatus, setReplyStatus] = useState<TicketRow["status"]>(
    tickets[0]?.status ?? "in_progress"
  );
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const selectedIdRef = useRef<string | null>(tickets[0]?.id ?? null);

  useEffect(() => {
    selectedIdRef.current = selectedTicket?.id ?? null;
  }, [selectedTicket]);

  const refreshSelectedMessages = useCallback(async () => {
    const targetId = selectedIdRef.current;
    if (!targetId) return;
    const res = await fetch(`/api/admin/tickets/${targetId}`);
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => ({ ...prev, [targetId]: data.messages ?? [] }));
    }
  }, []);

  useRealtimeSync({
    scope: "admin",
    channels: ["tickets"],
    onSync: refreshSelectedMessages,
  });

  useEffect(() => {
    if (selectedTicket && !messages[selectedTicket.id]) {
      refreshSelectedMessages();
    }
  }, [selectedTicket, messages, refreshSelectedMessages]);

  const loadMessages = async (ticket: TicketRow) => {
    setSelectedTicket(ticket);
    setReplyStatus(ticket.status);
    const res = await fetch(`/api/admin/tickets/${ticket.id}`);
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => ({ ...prev, [ticket.id]: data.messages ?? [] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSending(true);

    const res = await fetch(`/api/admin/tickets/${selectedTicket.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: replyStatus, reply: replyText.trim() || undefined }),
    });

    if (res.ok) {
      const { ticket } = await res.json();
      onTicketUpdated(ticket);
      setSelectedTicket(ticket);
      const msgRes = await fetch(`/api/admin/tickets/${ticket.id}`);
      if (msgRes.ok) {
        const msgData = await msgRes.json();
        setMessages((prev) => ({ ...prev, [ticket.id]: msgData.messages ?? [] }));
      }
      setReplyText("");
      onNotice(`Tiket "${ticket.title}" diperbarui & notifikasi dikirim ke customer.`);
    }
    setSending(false);
  };

  const filtered = tickets.filter((t) => filter === "all" || t.status === filter);
  const activeMsgs = selectedTicket ? messages[selectedTicket.id] ?? [] : [];

  return (
    <div className="space-y-4">
      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => {
          const count = st === "all" ? tickets.length : tickets.filter((t) => t.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-all",
                filter === st
                  ? "bg-violet-600 text-white shadow-[0_0_12px_rgba(124,58,237,0.3)]"
                  : "bg-[#1a2234] border border-white/8 text-gray-400 hover:text-white hover:border-white/14"
              )}
            >
              {st.replace("_", " ")}
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full font-bold",
                  filter === st ? "bg-white/20 text-white" : "bg-white/6 text-gray-500"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#111827] border border-white/8 p-16 text-center">
          <LifeBuoy size={36} className="text-gray-700 mx-auto mb-3" />
          <p className="text-sm font-semibold text-gray-400">Tidak ada tiket pada filter ini</p>
          <p className="text-xs text-gray-600 mt-1">Semua antrean support dalam kondisi bersih.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left pane: Ticket list */}
          <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-white/8 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/7 bg-[#1a2234]">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {filtered.length} Tiket
              </h3>
            </div>
            <div className="divide-y divide-white/5 max-h-130 overflow-y-auto">
              {filtered.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => loadMessages(t)}
                    className={cn(
                      "w-full text-left px-5 py-4 transition-colors cursor-pointer",
                      isSelected
                        ? "bg-violet-600/10 border-l-2 border-l-violet-500"
                        : "hover:bg-white/2 border-l-2 border-l-transparent"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-sm font-semibold text-white line-clamp-1">{t.title}</p>
                      <span
                        className={cn(
                          "shrink-0 inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize border",
                          TICKET_STATUS_STYLES[t.status] ?? "bg-white/5 text-gray-400 border-white/8"
                        )}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="capitalize">{t.category ?? "general"}</span>
                      <span>·</span>
                      <span className="capitalize">P{t.priority}</span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5">
                        <Clock size={10} /> {formatDate(t.created_at)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right pane: Conversation */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-white/8 flex flex-col min-h-120">
            {!selectedTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
                <MessageSquare size={36} className="mb-3 text-gray-700" />
                <p className="text-sm">Pilih tiket di kiri untuk membuka percakapan</p>
              </div>
            ) : (
              <>
                {/* Ticket meta header */}
                <div className="px-6 py-4 border-b border-white/7 bg-[#1a2234] rounded-t-2xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{selectedTicket.title}</h3>
                    <p className="text-xs text-gray-500 capitalize mt-0.5">
                      {selectedTicket.category ?? "general"} · Priority {selectedTicket.priority}
                    </p>
                  </div>
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value as TicketRow["status"])}
                    className="bg-[#111827] border border-white/10 hover:border-white/18 rounded-xl px-3 py-2 text-xs text-gray-300 outline-none cursor-pointer transition-colors"
                  >
                    {["open", "in_progress", "waiting", "resolved", "closed"].map((st) => (
                      <option key={st} value={st}>
                        {st.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Messages thread */}
                <div className="flex-1 px-6 py-4 space-y-3 max-h-72 overflow-y-auto">
                  {activeMsgs.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare size={24} className="mx-auto mb-2 text-gray-700" />
                      <p className="text-xs text-gray-500">
                        Klik tiket untuk memuat pesan atau kirim balasan di bawah.
                      </p>
                    </div>
                  ) : (
                    activeMsgs.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          "p-3.5 rounded-xl text-xs border",
                          m.is_staff
                            ? "bg-violet-500/10 border-violet-500/20 ml-8"
                            : "bg-white/3 border-white/7 mr-8"
                        )}
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span
                            className={cn(
                              "text-[10px] font-bold uppercase tracking-wider",
                              m.is_staff ? "text-violet-400" : "text-gray-400"
                            )}
                          >
                            {m.is_staff ? "Staff Engineer" : "Customer"}
                          </span>
                          <span className="text-[10px] text-gray-600">{formatDate(m.created_at)}</span>
                        </div>
                        <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{m.content}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Reply form */}
                <form
                  onSubmit={handleSubmit}
                  className="px-6 py-4 border-t border-white/7 space-y-3"
                >
                  {/* Quick reply templates */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] text-gray-600 self-center mr-1">Template:</span>
                    {CANNED_REPLIES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setReplyText(preset)}
                        className="text-[10px] px-2.5 py-1 rounded-lg bg-white/4 hover:bg-violet-500/15 border border-white/7 hover:border-violet-500/25 text-gray-500 hover:text-violet-400 cursor-pointer transition-all"
                      >
                        #{idx + 1}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Tulis balasan staff engineer..."
                    className="w-full bg-[#1a2234] border border-white/10 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none resize-none transition-all"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition-colors shadow-[0_0_16px_rgba(124,58,237,0.25)]"
                    >
                      <Send size={14} />
                      {sending ? "Mengirim..." : "Kirim & Update Status"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
