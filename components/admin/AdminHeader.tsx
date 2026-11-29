"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Menu,
  X,
  ShieldCheck,
  LayoutDashboard,
  Server,
  CreditCard,
  LifeBuoy,
  Layers,
  Users,
  ArrowLeftRight,
  LogOut,
  Megaphone,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { BroadcastModal } from "@/components/admin/BroadcastModal";

const MOBILE_ADMIN_NAV = [
  { icon: LayoutDashboard, label: "Executive NOC", tab: "overview" },
  { icon: Server, label: "All VPS Fleet", tab: "servers" },
  { icon: CreditCard, label: "Orders & Revenue", tab: "orders" },
  { icon: LifeBuoy, label: "Ticket Desk", tab: "tickets" },
  { icon: Layers, label: "Pricing & Plans", tab: "plans" },
  { icon: Users, label: "Customers CRM", tab: "customers" },
];

export function AdminHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";
  const { signOut } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-cyan-500/15 bg-[#030814]/85 backdrop-blur-xl px-4 sm:px-6 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="md:hidden p-2 rounded-xl glass border border-white/[0.08] text-zinc-400 hover:text-white"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-mono font-semibold text-cyan-300">
                NOC ONLINE · ADMIN MODE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setBroadcastOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:opacity-95 cursor-pointer transition-all"
            >
              <Megaphone size={14} />
              <span className="hidden sm:inline">Broadcast Notifikasi</span>
            </button>

            <Link
              href="/dashboard?view=customer"
              className="flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-indigo-500/40 text-zinc-300 hover:text-white transition-all"
            >
              <ArrowLeftRight size={14} className="text-indigo-400" />
              <span className="hidden sm:inline">Customer View</span>
            </Link>
          </div>
        </div>
      </header>

      <BroadcastModal open={broadcastOpen} onClose={() => setBroadcastOpen(false)} />

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-64 h-full bg-[#040914] border-r border-cyan-500/20 flex flex-col p-4"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-cyan-400" />
                  <span className="font-bold text-white text-sm">FuchurOps</span>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="text-zinc-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {MOBILE_ADMIN_NAV.map(({ icon: Icon, label, tab }) => {
                  const active = currentTab === tab;
                  const href = tab === "overview" ? "/admin" : `/admin?tab=${tab}`;
                  return (
                    <Link
                      key={tab}
                      href={href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                        active ? "bg-cyan-500/15 text-white" : "text-zinc-400 hover:text-white"
                      )}
                    >
                      <Icon size={16} className={active ? "text-cyan-400" : "text-zinc-500"} />
                      {label}
                    </Link>
                  );
                })}
              </nav>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
