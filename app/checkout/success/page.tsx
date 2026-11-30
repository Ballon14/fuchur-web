"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Server,
  ArrowRight,
  Sparkles,
  Terminal,
  Clock,
  RefreshCw,
} from "lucide-react";

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const initialServerId = searchParams.get("serverId");
  const mode = searchParams.get("mode");
  const gateway = searchParams.get("gateway");

  const [serverId, setServerId] = useState<string | null>(initialServerId);
  const [verifying, setVerifying] = useState(
    Boolean(gateway === "midtrans" && orderId && !initialServerId)
  );
  const [txStatus, setTxStatus] = useState<string>(
    gateway === "midtrans" && !initialServerId ? "verifying" : "paid"
  );
  const [error, setError] = useState<string | null>(null);

  const verifyMidtrans = useCallback(async () => {
    if (!orderId) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch("/api/midtrans/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memverifikasi pembayaran Midtrans");
        setTxStatus("pending");
      } else if (data.status === "paid" && data.serverId) {
        setServerId(data.serverId);
        setTxStatus("paid");
      } else {
        setTxStatus(data.status ?? "pending");
      }
    } catch {
      setError("Gagal terhubung ke server verifikasi");
      setTxStatus("pending");
    } finally {
      setVerifying(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (gateway !== "midtrans" || !orderId || initialServerId) return;
    let cancelled = false;

    fetch("/api/midtrans/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    })
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error ?? "Gagal memverifikasi pembayaran Midtrans");
          setTxStatus("pending");
        } else if (data.status === "paid" && data.serverId) {
          setServerId(data.serverId);
          setTxStatus("paid");
        } else {
          setTxStatus(data.status ?? "pending");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setError("Gagal terhubung ke server verifikasi");
        setTxStatus("pending");
      })
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [gateway, orderId, initialServerId]);

  const isPaid = txStatus === "paid";

  useEffect(() => {
    if (!isPaid || !serverId) return;
    const timer = setTimeout(() => {
      router.replace(`/dashboard/servers/${serverId}?tab=console`);
    }, 1500);
    return () => clearTimeout(timer);
  }, [isPaid, serverId, router]);

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className={`max-w-lg w-full glass rounded-3xl border p-8 sm:p-10 text-center ${
          isPaid
            ? "border-emerald-500/30 shadow-[0_0_80px_rgba(16,185,129,0.18)]"
            : "border-amber-500/30 shadow-[0_0_80px_rgba(245,158,11,0.14)]"
        }`}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 ${
            isPaid
              ? "bg-linear-to-br from-emerald-500 to-cyan-500 shadow-[0_0_40px_rgba(16,185,129,0.5)]"
              : "bg-linear-to-br from-amber-500 to-orange-500 shadow-[0_0_40px_rgba(245,158,11,0.4)]"
          }`}
        >
          {verifying ? (
            <RefreshCw size={36} className="text-white animate-spin" />
          ) : isPaid ? (
            <CheckCircle2 size={40} className="text-white" />
          ) : (
            <Clock size={38} className="text-white" />
          )}
        </motion.div>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold mb-4 ${
            isPaid
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-amber-500/10 border-amber-500/20 text-amber-400"
          }`}
        >
          <Sparkles size={12} />
          {verifying
            ? "Memverifikasi Pembayaran Midtrans..."
            : mode === "sandbox"
            ? "Instant Provisioning Complete"
            : isPaid
            ? gateway === "midtrans"
              ? "Pembayaran Midtrans Terkonfirmasi"
              : "Payment Confirmed"
            : `Status Transaksi: ${txStatus}`}
        </div>

        <h1 className="text-3xl font-bold text-white mb-3">
          {verifying
            ? "Memproses Order..."
            : isPaid
            ? "Your VPS is Live!"
            : "Menunggu Pembayaran"}
        </h1>
        <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
          {verifying
            ? "Kami sedang mengecek status pembayaran Anda di Midtrans dan menyiapkan server VPS."
            : isPaid
            ? "Server VPS Anda sudah aktif, terhubung jaringan, dan siap digunakan. Buka Console untuk melihat IP & SSH."
            : "Jika Anda baru saja menyelesaikan pembayaran di Midtrans (QRIS/VA/E-Wallet), klik tombol Cek Status di bawah."}
        </p>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {orderId && (
          <div className="glass rounded-xl border border-white/6 p-4 mb-8 text-left space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-zinc-500">Order ID</span>
              <span className="text-zinc-300">{orderId.slice(0, 12)}...</span>
            </div>
            {serverId && (
              <div className="flex justify-between">
                <span className="text-zinc-500">Server ID</span>
                <span className="text-emerald-400">{serverId.slice(0, 12)}...</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-500">Status</span>
              <span className={isPaid ? "text-emerald-400" : "text-amber-400"}>
                {isPaid ? "running" : txStatus}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          {isPaid ? (
            <Link
              href={serverId ? `/dashboard/servers/${serverId}` : "/dashboard/servers"}
              className="flex-1"
            >
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold py-3.5 rounded-xl cursor-pointer text-sm"
              >
                <Terminal size={16} />
                Open Server Console
                <ArrowRight size={15} />
              </motion.button>
            </Link>
          ) : (
            <button
              type="button"
              onClick={verifyMidtrans}
              disabled={verifying}
              className="flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold py-3.5 rounded-xl cursor-pointer text-sm disabled:opacity-60"
            >
              <RefreshCw size={15} className={verifying ? "animate-spin" : ""} />
              {verifying ? "Mengecek..." : "Cek Status Pembayaran"}
            </button>
          )}
          <Link href="/dashboard" className="flex-1">
            <button className="w-full flex items-center justify-center gap-2 glass border border-white/10 hover:border-white/25 text-white font-medium py-3.5 rounded-xl cursor-pointer text-sm transition-all">
              <Server size={15} />
              Dashboard
            </button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-32 text-center text-zinc-500 text-sm">
          Loading confirmation...
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
