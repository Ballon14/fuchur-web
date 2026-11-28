"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Send, CheckCircle2, Headphones, Clock } from "lucide-react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">
            Contact Sales & Support
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Let&apos;s scale your <span className="text-gradient">infrastructure</span>
          </h1>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Need custom bare-metal clusters, enterprise SLAs, or migration assistance?
            Our cloud architects respond within minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="md:col-span-2 space-y-4">
            {[
              {
                icon: Headphones,
                title: "24/7 Engineering Support",
                desc: "Average first response time under 5 minutes for all active plans.",
              },
              {
                icon: Clock,
                title: "Custom Architecture",
                desc: "Private VLANs, custom BGP announcements, and dedicated hardware.",
              },
              {
                icon: Mail,
                title: "Direct Email",
                desc: "enterprise@fuchurcloud.com",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass rounded-2xl border border-white/[0.08] p-5">
                <Icon size={20} className="text-indigo-400 mb-3" />
                <h3 className="text-white font-semibold text-sm mb-1">{title}</h3>
                <p className="text-zinc-500 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="md:col-span-3 glass rounded-2xl border border-white/[0.08] p-8">
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <CheckCircle2 size={48} className="text-emerald-400 mx-auto mb-4" />
                <h3 className="text-white font-bold text-xl mb-2">Message received!</h3>
                <p className="text-zinc-400 text-sm mb-6">
                  Thanks {name}, our team will reply to <span className="text-white">{email}</span> shortly.
                </p>
                <button
                  onClick={() => {
                    setSent(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="text-sm text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  Send another inquiry
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Your Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">How can we help?</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your workload, region preferences, and traffic volume..."
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none resize-none"
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(99,102,241,0.5)" }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold py-3.5 rounded-xl cursor-pointer"
                >
                  <MessageSquare size={16} />
                  Send Message
                  <Send size={14} />
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
