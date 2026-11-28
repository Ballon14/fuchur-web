"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Server, ArrowRight, Sparkles, Terminal } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const serverId = searchParams.get("serverId");
  const mode = searchParams.get("mode");

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="max-w-lg w-full glass rounded-3xl border border-emerald-500/30 p-8 sm:p-10 text-center shadow-[0_0_80px_rgba(16,185,129,0.18)]"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.5)]"
        >
          <CheckCircle2 size={40} className="text-white" />
        </motion.div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
          <Sparkles size={12} />
          {mode === "sandbox" ? "Instant Provisioning Complete" : "Payment Confirmed"}
        </div>

        <h1 className="text-3xl font-bold text-white mb-3">Your VPS is Live!</h1>
        <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
          Your cloud server has been provisioned, networked, and booted. You can inspect
          real-time metrics, IP credentials, and SSH console directly from your dashboard.
        </p>

        {orderId && (
          <div className="glass rounded-xl border border-white/[0.06] p-4 mb-8 text-left space-y-2 text-xs font-mono">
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
              <span className="text-emerald-400">running</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={serverId ? `/dashboard/servers/${serverId}` : "/dashboard/servers"}
            className="flex-1"
          >
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold py-3.5 rounded-xl cursor-pointer text-sm"
            >
              <Terminal size={16} />
              Open Server Console
              <ArrowRight size={15} />
            </motion.button>
          </Link>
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
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-zinc-500 text-sm">Loading confirmation...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
