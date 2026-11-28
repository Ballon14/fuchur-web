"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { MailCheck, ArrowLeft, Zap } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "your email";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white text-xl">
            Fuchur<span className="text-gradient">Cloud</span>
          </span>
        </Link>
      </div>

      <div className="glass rounded-2xl border border-white/[0.08] p-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-6">
          <MailCheck size={28} className="text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Check your inbox</h1>
        <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
          We&apos;ve sent a confirmation link to{" "}
          <span className="text-white font-medium">{email}</span>. Click the link
          to activate your FuchurCloud account.
        </p>

        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Sign In
        </Link>
      </div>
    </motion.div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="glass rounded-2xl p-8 text-center text-zinc-500 text-sm">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
