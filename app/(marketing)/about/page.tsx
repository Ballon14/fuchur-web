import { StatsSection } from "@/components/marketing/StatsSection";
import { TestimonialsSlider } from "@/components/marketing/TestimonialsSlider";
import { CTABanner } from "@/components/marketing/CTABanner";
import { Shield, Cpu, Globe, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Our Infrastructure & Mission",
  description:
    "Learn how FuchurCloud builds ultra-fast, developer-first VPS infrastructure across 170+ global locations.",
};

const PILLARS = [
  {
    icon: Zap,
    title: "Speed First",
    desc: "Gen4 NVMe arrays and AMD EPYC processors ensure sub-millisecond disk I/O and blistering compute throughput.",
  },
  {
    icon: Shield,
    title: "Zero-Trust Security",
    desc: "Hardware-level KVM isolation, encrypted volumes, and always-on 100Gbps DDoS scrubbing protect every node.",
  },
  {
    icon: Globe,
    title: "Truly Global",
    desc: "With 170+ edge & core PoPs, your applications sit within milliseconds of every user on earth.",
  },
  {
    icon: Cpu,
    title: "Transparent Pricing",
    desc: "Predictable flat-rate billing with generous bandwidth included — no surprise egress bills.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-28 pb-10">
      <section className="max-w-5xl mx-auto px-4 text-center mb-16">
        <span className="inline-block text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">
          About FuchurCloud
        </span>
        <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">
          Cloud infrastructure engineered for{" "}
          <span className="text-gradient">pure velocity</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed">
          We built FuchurCloud because developers deserve bare-metal speed with the
          simplicity of one-click cloud provisioning — without hyperscaler bloat or opaque pricing.
        </p>
      </section>

      <StatsSection />

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PILLARS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-2xl border border-white/[0.08] p-7">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mb-4">
                <Icon size={20} className="text-white" />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <TestimonialsSlider />
      <CTABanner />
    </div>
  );
}
