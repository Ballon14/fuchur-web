"use client";

import { motion, type Variants } from "framer-motion";
import {
  Zap, Shield, Globe, RefreshCw, BarChart3, HardDrive,
  Clock, Cpu, Database, Lock, Headphones, Server,
} from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "NVMe SSD Storage",
    description: "Up to 10x faster than traditional SSDs with our enterprise NVMe drives for lightning-fast I/O performance.",
    color: "from-amber-500 to-orange-600",
    glow: "rgba(245,158,11,0.3)",
  },
  {
    icon: Shield,
    title: "DDoS Protection",
    description: "Enterprise-grade DDoS mitigation with up to 100Gbps protection included on every plan at no extra cost.",
    color: "from-indigo-500 to-violet-600",
    glow: "rgba(99,102,241,0.3)",
  },
  {
    icon: Globe,
    title: "170+ Datacenters",
    description: "Deploy your servers in 170+ locations worldwide for the lowest latency to your users wherever they are.",
    color: "from-cyan-500 to-blue-600",
    glow: "rgba(6,182,212,0.3)",
  },
  {
    icon: RefreshCw,
    title: "1-Click OS Reinstall",
    description: "Reinstall your operating system in seconds from our library of 15+ Linux & Windows distributions.",
    color: "from-emerald-500 to-teal-600",
    glow: "rgba(16,185,129,0.3)",
  },
  {
    icon: BarChart3,
    title: "Real-Time Monitoring",
    description: "Live CPU, RAM, disk, and bandwidth metrics with beautiful charts. Get alerts before problems happen.",
    color: "from-rose-500 to-pink-600",
    glow: "rgba(244,63,94,0.3)",
  },
  {
    icon: HardDrive,
    title: "Automated Backups",
    description: "Daily automated backups with one-click restore. Never lose your data with our geo-redundant storage.",
    color: "from-violet-500 to-purple-600",
    glow: "rgba(139,92,246,0.3)",
  },
  {
    icon: Clock,
    title: "99.99% Uptime SLA",
    description: "Guaranteed uptime backed by financial SLA. Redundant power, cooling, and network connectivity.",
    color: "from-sky-500 to-cyan-600",
    glow: "rgba(14,165,233,0.3)",
  },
  {
    icon: Cpu,
    title: "Dedicated vCPUs",
    description: "Guaranteed CPU resources — not shared with noisy neighbors. Consistent performance you can rely on.",
    color: "from-indigo-500 to-blue-600",
    glow: "rgba(99,102,241,0.3)",
  },
  {
    icon: Headphones,
    title: "24/7 Expert Support",
    description: "Real humans available around the clock via live chat and tickets. Average response time under 5 minutes.",
    color: "from-emerald-500 to-green-600",
    glow: "rgba(16,185,129,0.3)",
  },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] } },
};

export function FeatureGrid() {
  return (
    <section className="py-24 px-4 relative">
      {/* Section header */}
      <div className="max-w-3xl mx-auto text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">
            Why FuchurCloud
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5">
            Everything you need to{" "}
            <span className="text-gradient">scale infinitely</span>
          </h2>
          <p className="text-zinc-400 text-lg">
            Enterprise features, developer-friendly tools, and transparent pricing.
            No surprises, no hidden fees.
          </p>
        </motion.div>
      </div>

      {/* Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              variants={item}
              whileHover={{
                y: -4,
                boxShadow: `0 0 40px ${feature.glow}`,
              }}
              className="glass rounded-2xl p-6 border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 group cursor-default"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                style={{ boxShadow: `0 0 20px ${feature.glow}` }}
              >
                <Icon size={22} className="text-white" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
