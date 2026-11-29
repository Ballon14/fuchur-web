"use client";

import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export default function RegisterPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center"
    >
      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white text-xl">
            Fuchur<span className="text-gradient">Cloud</span>
          </span>
        </Link>
      </div>

      <SignUp
        path="/register"
        routing="path"
        signInUrl="/login"
        forceRedirectUrl="/dashboard"
      />
    </motion.div>
  );
}
