"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, Zap, Shield, Globe } from "lucide-react";

const TYPEWRITER_WORDS = [
  "Lightning-Fast VPS",
  "Global Infrastructure",
  "Enterprise Security",
  "Instant Deployment",
  "99.99% Uptime",
];

function useTypewriter(words: string[], speed = 80, pause = 1800) {
  const [displayed, setDisplayed] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];
    const timeout = setTimeout(
      () => {
        if (!deleting) {
          setDisplayed(current.slice(0, charIdx + 1));
          if (charIdx + 1 === current.length) {
            setTimeout(() => setDeleting(true), pause);
          } else {
            setCharIdx((c) => c + 1);
          }
        } else {
          setDisplayed(current.slice(0, charIdx - 1));
          if (charIdx === 0) {
            setDeleting(false);
            setWordIdx((w) => (w + 1) % words.length);
          } else {
            setCharIdx((c) => c - 1);
          }
        }
      },
      deleting ? speed / 2 : speed
    );
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return displayed;
}

const TRUST_BADGES = [
  { icon: Zap, label: "NVMe SSD Storage" },
  { icon: Shield, label: "DDoS Protection" },
  { icon: Globe, label: "170+ Datacenters" },
];

export function HeroSection() {
  const typewriter = useTypewriter(TYPEWRITER_WORDS);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 border border-indigo-500/30"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-sm text-zinc-300">
            All systems operational — 99.99% uptime this month
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-none mb-6"
        >
          <span className="text-white">The World&apos;s</span>
          <br />
          <span className="text-gradient">{typewriter}</span>
          <span className="animate-pulse text-indigo-400">|</span>
          <br />
          <span className="text-white">Platform</span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-10"
        >
          Deploy VPS servers in seconds across 170+ global datacenters.
          NVMe SSD, DDoS protection, and 24/7 expert support — starting at{" "}
          <span className="text-indigo-400 font-semibold">$6.99/month</span>.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link href="/pricing">
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: "0 0 40px rgba(99,102,241,0.6)",
              }}
              whileTap={{ scale: 0.98 }}
              className="group flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 
                         text-white font-semibold px-8 py-4 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)]
                         transition-all duration-300 cursor-pointer"
            >
              Deploy Your VPS
              <ArrowRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </motion.button>
          </Link>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 glass border border-white/10 hover:border-indigo-500/40 
                       text-white font-medium px-8 py-4 rounded-xl transition-all duration-300 cursor-pointer"
          >
            <Play size={16} className="text-indigo-400" />
            Watch Demo
          </motion.button>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-6 sm:gap-10"
        >
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-zinc-500">
              <Icon size={16} className="text-indigo-400" />
              <span className="text-sm">{label}</span>
            </div>
          ))}
        </motion.div>

        {/* Floating server card */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.6, type: "spring" }}
          className="mt-20 relative mx-auto max-w-2xl"
        >
          <div className="animate-float">
            <div className="glass rounded-2xl p-6 border border-indigo-500/20 shadow-[0_0_60px_rgba(99,102,241,0.15)]">
              {/* Server header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                    <Zap size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">vps-pro-sg-01</p>
                    <p className="text-xs text-zinc-500">Singapore · 4 vCPU · 8GB RAM</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-xs text-emerald-400 font-medium">Running</span>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "CPU", value: 42, color: "from-indigo-500 to-violet-500" },
                  { label: "RAM", value: 61, color: "from-cyan-500 to-blue-500" },
                  { label: "Disk", value: 28, color: "from-emerald-500 to-teal-500" },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-400">{label}</span>
                      <span className="text-white font-medium">{value}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 1.5, delay: 0.8, ease: "easeOut" }}
                        className={`h-full bg-gradient-to-r ${color} rounded-full`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* IP */}
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-zinc-500 font-mono">192.168.1.xxx</span>
                <span className="text-xs text-zinc-500">Uptime: 99 days 14h</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
