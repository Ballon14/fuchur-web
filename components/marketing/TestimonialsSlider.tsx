"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Arjun Pratama",
    role: "CTO at FinScale",
    quote:
      "Migrating 40+ microservices from AWS to FuchurCloud cut our monthly bill by 58% while dropping p99 latency below 18ms in Singapore.",
    rating: 5,
    avatar: "AP",
  },
  {
    name: "Elena Vance",
    role: "Lead DevOps at HyperNode",
    quote:
      "The NVMe I/O throughput is unreal. Provisioning takes 40 seconds and the real-time telemetry dashboard gives us instant visibility.",
    rating: 5,
    avatar: "EV",
  },
  {
    name: "Marcus Chen",
    role: "Founder at CraftSaaS",
    quote:
      "We survived a 45Gbps DDoS wave without a single dropped request. Support answered in 2 minutes flat. Easily the best VPS host we've used.",
    rating: 5,
    avatar: "MC",
  },
];

export function TestimonialsSlider() {
  return (
    <section className="py-24 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-violet-400 uppercase mb-4">
            Loved by Developers
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Built for teams that{" "}
            <span className="text-gradient">ship fast</span>
          </h2>
          <p className="text-zinc-400">
            Join 50,000+ engineers, startups, and enterprises running mission-critical workloads.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl border border-white/[0.08] hover:border-indigo-500/30 p-7 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} size={14} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote size={18} className="text-indigo-500/40" />
                </div>
                <p className="text-zinc-300 text-sm leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
