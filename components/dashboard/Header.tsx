"use client";

import { useState } from "react";
import {
  Bell,
  Search,
  Plus,
  Menu,
  X,
  LayoutDashboard,
  Server,
  CreditCard,
  LifeBuoy,
  Settings,
  Zap,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const MOBILE_NAV = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Server, label: "Servers", href: "/dashboard/servers" },
  { icon: CreditCard, label: "Billing", href: "/dashboard/billing" },
  { icon: LifeBuoy, label: "Support", href: "/dashboard/support" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function DashboardHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#030712]/80 backdrop-blur-xl px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="md:hidden p-2 rounded-xl glass border border-white/[0.06] text-zinc-400 hover:text-white"
          >
            <Menu size={18} />
          </button>

          <div className="flex-1 relative max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              type="text"
              placeholder="Search servers, invoices..."
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500/40 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <Link href="/pricing">
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(99,102,241,0.4)" }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-3 sm:px-4 py-2.5 rounded-xl cursor-pointer transition-all"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Deploy VPS</span>
              </motion.button>
            </Link>

            <button
              aria-label="Notifications"
              className="relative w-10 h-10 glass border border-white/[0.06] hover:border-indigo-500/30 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white transition-all cursor-pointer"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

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
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-64 h-full bg-[#060b14] border-r border-white/[0.08] flex flex-col p-4"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06]">
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                    <Zap size={15} className="text-white" />
                  </div>
                  <span className="font-bold text-white text-base">
                    Fuchur<span className="text-gradient">Cloud</span>
                  </span>
                </Link>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="text-zinc-400 hover:text-white p-1"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="flex-1 space-y-1">
                {MOBILE_NAV.map(({ icon: Icon, label, href }) => {
                  const active =
                    pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                        active
                          ? "bg-indigo-500/15 text-white border border-indigo-500/20"
                          : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                      )}
                    >
                      <Icon size={18} className={active ? "text-indigo-400" : "text-zinc-500"} />
                      {label}
                    </Link>
                  );
                })}
              </nav>

              <button
                onClick={signOut}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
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
