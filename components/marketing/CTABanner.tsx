"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function CTABanner() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-700 to-cyan-600" />
          <div className="absolute inset-0 bg-noise opacity-30" />
          
          {/* Glow orbs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/20 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-400/20 rounded-full blur-[80px]" />

          {/* Content */}
          <div className="relative z-10 p-12 md:p-16 text-center">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5 leading-tight">
              Start your 7-day
              <br />
              free trial today
            </h2>
            <p className="text-indigo-200 text-lg mb-10 max-w-xl mx-auto">
              No credit card required. Deploy your first VPS in under 60 seconds.
              Cancel anytime, no questions asked.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/pricing">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(255,255,255,0.3)" }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 bg-white text-indigo-700 font-bold px-8 py-4 rounded-xl cursor-pointer transition-all"
                >
                  Deploy Now — Free
                  <ArrowRight size={18} />
                </motion.button>
              </Link>
              <Link href="/pricing">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 border-2 border-white/40 hover:border-white/70 text-white font-semibold px-8 py-4 rounded-xl cursor-pointer transition-all"
                >
                  View All Plans
                </motion.button>
              </Link>
            </div>

            <p className="text-indigo-300 text-xs mt-8">
              Trusted by 50,000+ developers worldwide · 99.99% uptime SLA
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
