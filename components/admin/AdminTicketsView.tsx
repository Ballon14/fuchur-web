"use client";

import { useState } from "react";
import { LifeBuoy, Send, MessageSquare } from "lucide-react";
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

export function AdminTicketsView({
  tickets,
  onTicketUpdated,
  onNotice,
}: AdminTicketsViewProps) {
  const [filter, setFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<TicketRow | null>(tickets[0] ?? null);
  const [messages, setMessages] = useState<Record<string, TicketMessageRow[]>>({});
  const [replyStatus, setReplyStatus] = useState<TicketRow["status"]>(
    tickets[0]?.status ?? "in_progress"
  );
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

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
      onNotice(`Tiket "${ticket.title}" diperbarui & notifikasi terkirim ke customer.`);
    }
    setSending(false);
  };

  const filtered = tickets.filter((t) => filter === "all" || t.status === filter);
  const activeMsgs = selectedTicket ? messages[selectedTicket.id] ?? [] : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["all", "open", "in_progress", "resolved", "closed"].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize transition-all cursor-pointer",
              filter === st
                ? "bg-cyan-600 text-white"
                : "bg-white/[0.03] border border-white/[0.08] text-zinc-400 hover:text-white"
            )}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] p-14 text-center">
          <LifeBuoy size={32} className="text-cyan-400 mx-auto mb-3" />
          <p className="text-white font-semibold text-sm">Belum ada tiket pada filter ini</p>
          <p className="text-xs text-zinc-500 mt-1">Semua antrean support dalam kondisi bersih.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left pane: Ticket list */}
          <div className="lg:col-span-5 rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] divide-y divide-white/[0.05] max-h-[560px] overflow-y-auto">
            {filtered.map((t) => {
              const isSelected = selectedTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => loadMessages(t)}
                  className={cn(
                    "w-full text-left p-4 transition-colors cursor-pointer",
                    isSelected ? "bg-cyan-500/10 border-l-2 border-l-cyan-400" : "hover:bg-white/[0.02]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-white line-clamp-1">{t.title}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-cyan-300 capitalize shrink-0">
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1 capitalize">
                    {t.category ?? "general"} · Priority {t.priority} · {formatDate(t.created_at)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right pane: Conversation */}
          <div className="lg:col-span-7 rounded-2xl bg-[#070d1a]/90 border border-white/[0.08] p-5 flex flex-col justify-between min-h-[460px]">
            {!selectedTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs">
                <MessageSquare size={28} className="mb-2 text-zinc-700" />
                Pilih tiket di sebelah kiri untuk membuka percakapan.
              </div>
            ) : (
              <>
                <div className="pb-4 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{selectedTicket.title}</h3>
                    <p className="text-[11px] text-zinc-500 capitalize">
                      {selectedTicket.category ?? "general"} · Priority {selectedTicket.priority}
                    </p>
                  </div>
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

                <div className="flex-1 py-4 space-y-3 max-h-64 overflow-y-auto">
                  {activeMsgs.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-6">
                      Klik tiket untuk memuat pesan atau kirim balasan di bawah.
                    </p>
                  ) : (
                    activeMsgs.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          "p-3.5 rounded-xl text-xs border",
                          m.is_staff
                            ? "bg-cyan-500/10 border-cyan-500/25 ml-8"
                            : "bg-white/[0.03] border-white/[0.06] mr-8"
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
                    ))
                  )}
                </div>

                <form onSubmit={handleSubmit} className="pt-3 border-t border-white/[0.06] space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {CANNED_REPLIES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setReplyText(preset)}
                        className="text-[10px] px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-cyan-500/15 border border-white/[0.06] text-zinc-400 hover:text-cyan-300 cursor-pointer transition-colors"
                      >
                        Template #{idx + 1}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Tulis balasan staff engineer..."
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    <Send size={13} /> {sending ? "Mengirim..." : "Kirim & Update Status"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
