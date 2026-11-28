"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Minus, ChevronDown } from "lucide-react";

const COMPARISON_ROWS = [
  { feature: "Dedicated vCPU Cores", values: ["1", "2", "4", "8", "16"] },
  { feature: "DDR5 ECC RAM", values: ["2 GB", "4 GB", "8 GB", "16 GB", "32 GB"] },
  { feature: "NVMe Gen4 Storage", values: ["40 GB", "80 GB", "160 GB", "320 GB", "640 GB"] },
  { feature: "Monthly Transfer", values: ["1 TB", "2 TB", "4 TB", "8 TB", "16 TB"] },
  { feature: "Network Port Speed", values: ["1 Gbps", "2 Gbps", "5 Gbps", "10 Gbps", "10 Gbps"] },
  { feature: "100Gbps DDoS Protection", values: [true, true, true, true, true] },
  { feature: "Windows Server Support", values: [false, true, true, true, true] },
  { feature: "Automated Backups", values: ["Manual", "Weekly", "Weekly", "Daily", "Hourly"] },
  { feature: "Dedicated IPv4 + IPv6", values: [false, false, true, true, "2x IPv4"] },
  { feature: "99.99% Uptime SLA", values: [true, true, true, true, true] },
];

const FAQS = [
  {
    q: "How fast is VPS provisioning after checkout?",
    a: "Your VPS instance is provisioned automatically in under 60 seconds. You'll get immediate access to your IPv4 address, root credentials, and live metrics in the dashboard.",
  },
  {
    q: "Can I upgrade or downgrade my VPS plan anytime?",
    a: "Yes! Scale CPU, RAM, and NVMe storage vertically from your dashboard with zero data loss and minimal reboot time.",
  },
  {
    q: "What operating systems are supported?",
    a: "We offer 1-click installs for Ubuntu 24.04/22.04 LTS, Debian 12, AlmaLinux 9, Rocky Linux, and Windows Server 2022 on Essential plans and above.",
  },
  {
    q: "Is DDoS protection included for free?",
    a: "Every FuchurCloud VPS includes always-on L3/L4/L7 DDoS mitigation up to 100Gbps at zero additional charge.",
  },
  {
    q: "Do you offer a money-back guarantee?",
    a: "Yes — we provide a 7-day risk-free trial and a 30-day money-back guarantee if FuchurCloud doesn't exceed your expectations.",
  },
];

export function ComparisonTable() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Compare all specifications</h2>
          <p className="text-zinc-500 text-sm">Side-by-side breakdown of every VPS tier</p>
        </div>

        <div className="glass rounded-2xl border border-white/[0.08] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="py-4 px-6 text-xs uppercase tracking-wider text-zinc-500">Feature</th>
                {["Starter", "Essential", "Pro", "Business", "Elite"].map((name) => (
                  <th key={name} className="py-4 px-4 text-sm font-bold text-white text-center">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-6 text-sm text-zinc-300 font-medium">{row.feature}</td>
                  {row.values.map((val, idx) => (
                    <td key={idx} className="py-3.5 px-4 text-center text-sm text-zinc-400">
                      {typeof val === "boolean" ? (
                        val ? (
                          <Check size={16} className="text-emerald-400 mx-auto" />
                        ) : (
                          <Minus size={16} className="text-zinc-700 mx-auto" />
                        )
                      ) : (
                        <span className="font-mono text-xs text-zinc-300">{val}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Frequently Asked Questions</h2>
          <p className="text-zinc-500 text-sm">Everything you need to know before deploying</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className="glass rounded-2xl border border-white/[0.08] overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-sm font-semibold text-white">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-zinc-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-400" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 pb-5 text-sm text-zinc-400 leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
