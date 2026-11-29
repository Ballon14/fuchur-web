"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, CheckCircle2, AlertCircle, Megaphone } from "lucide-react";
import type { ProfileRow } from "@/types/database.types";

interface BroadcastModalProps {
  open: boolean;
  onClose: () => void;
  profiles?: ProfileRow[];
  initialTarget?: string;
}

export function BroadcastModal({
  open,
  onClose,
  profiles = [],
  initialTarget = "ALL",
}: BroadcastModalProps) {
  const [targetUserId, setTargetUserId] = useState(initialTarget);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"info" | "success" | "warning" | "billing" | "ticket">("info");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);

    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, title, message, type }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({
          ok: true,
          text: `Notifikasi berhasil dikirim ke ${data.sentCount} penerima!`,
        });
        setTitle("");
        setMessage("");
      } else {
        setResult({ ok: false, text: data.error || "Gagal mengirim notifikasi." });
      }
    } catch {
      setResult({ ok: false, text: "Network error." });
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#070d1a] border border-cyan-500/30 shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
                  <Megaphone size={17} className="text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-sm">Kirim Notifikasi Customer</h2>
                  <p className="text-[11px] text-zinc-500">Muncul langsung di Bell Notification user</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {result && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  result.ok
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                    : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                }`}
              >
                {result.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{result.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Penerima</label>
                  <select
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    className="w-full bg-[#091223] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                  >
                    <option value="ALL">Semua Customer ({profiles.length})</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name || p.id.slice(0, 12)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Tipe</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as typeof type)}
                    className="w-full bg-[#091223] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                  >
                    <option value="info">Info / Maintenance</option>
                    <option value="success">Success / Promo</option>
                    <option value="warning">Warning / Alert</option>
                    <option value="billing">Billing</option>
                    <option value="ticket">Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Judul Notifikasi</label>
                <input
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Jadwal Maintenance Cluster Singapore"
                  className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Pesan</label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis pengumuman atau informasi penting untuk customer..."
                  className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-semibold px-5 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  <Send size={13} /> {sending ? "Mengirim..." : "Kirim Notifikasi"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
