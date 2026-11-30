"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  LogOut,
  Megaphone,
  Bell,
  ChevronRight,
  Eye,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { BroadcastModal } from "@/components/admin/BroadcastModal";

const MOBILE_ADMIN_NAV = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin" },
  { icon: Server, label: "VPS Fleet", href: "/admin/servers" },
  { icon: CreditCard, label: "Orders", href: "/admin/orders" },
  { icon: LifeBuoy, label: "Ticket Desk", href: "/admin/tickets" },
  { icon: Layers, label: "Plans", href: "/admin/plans" },
  { icon: Users, label: "Customers", href: "/admin/customers" },
];

const BREADCRUMB_LABELS: Record<string, string> = {
  "/admin": "Executive Overview",
  "/admin/servers": "VPS Fleet",
  "/admin/orders": "Orders & Revenue",
  "/admin/tickets": "Ticket Desk",
  "/admin/plans": "Pricing & Plans",
  "/admin/customers": "Customers CRM",
};

export function AdminHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [onlineVisitors, setOnlineVisitors] = useState<number>(0);
  const [totalVisits, setTotalVisits] = useState<number>(0);
  const pathname = usePathname();
  const { signOut } = useAuth();

  const loadVisitors = useCallback(() => {
    fetch("/api/visitors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.onlineCount === "number") {
          setOnlineVisitors(data.onlineCount);
        }
        if (typeof data?.totalVisits === "number") {
          setTotalVisits(data.totalVisits);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadVisitors();
  }, [loadVisitors]);

  const { status: realtimeStatus } = useRealtimeSync({
    scope: "admin",
    channels: ["visitors"],
    onSync: loadVisitors,
  });

  const pageLabel = BREADCRUMB_LABELS[pathname] ?? "Admin Panel";

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#0d1424]/90 backdrop-blur-xl border-b border-white/7 px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Left: mobile hamburger + breadcrumb */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="md:hidden p-2 rounded-lg bg-white/5 border border-white/8 text-gray-400 hover:text-white transition-colors"
            >
              <Menu size={18} />
            </button>
            {/* Breadcrumb */}
            <nav className="hidden md:flex items-center gap-1.5 text-sm">
              <span className="text-gray-500">Admin</span>
              <ChevronRight size={14} className="text-gray-600" />
              <span className="text-gray-200 font-medium">{pageLabel}</span>
            </nav>
            {/* Mobile title */}
            <span className="md:hidden text-sm font-semibold text-white">{pageLabel}</span>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-2">
            {/* Live Visitor Counter */}
            <div
              title="Total kunjungan website & pengunjung aktif saat ini"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-medium text-cyan-300"
            >
              <Eye size={12} className="text-cyan-400" />
              <span>{totalVisits.toLocaleString("id-ID")} Visits</span>
              <span className="text-cyan-500/70">·</span>
              <span>{onlineVisitors} Online</span>
            </div>

            {/* Live indicator */}
            <div
              className={cn(
                "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium",
                realtimeStatus === "live"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-amber-500/10 border-amber-500/20 text-amber-400"
              )}
            >
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full animate-pulse",
                  realtimeStatus === "live" ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
              {realtimeStatus === "live"
                ? "Realtime Live"
                : realtimeStatus === "reconnecting"
                  ? "Reconnecting..."
                  : "Connecting..."}
            </div>

            {/* Broadcast button */}
            <button
              type="button"
              onClick={() => setBroadcastOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer shadow-[0_0_16px_rgba(124,58,237,0.3)]"
            >
              <Megaphone size={14} />
              <span className="hidden sm:inline">Broadcast</span>
            </button>
          </div>
        </div>
      </header>

      <BroadcastModal open={broadcastOpen} onClose={() => setBroadcastOpen(false)} />

      {/* Mobile Drawer */}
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
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-64 h-full bg-[#0d1424] border-r border-white/7 flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/7">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                    <ShieldCheck size={15} className="text-white" />
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm">FuchurCloud</span>
                    <p className="text-[10px] text-violet-400 uppercase tracking-widest">Admin</p>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Nav items */}
              <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {MOBILE_ADMIN_NAV.map(({ icon: Icon, label, href }) => {
                  const active =
                    href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                        active
                          ? "bg-violet-600/15 text-white border border-violet-500/25"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          active ? "bg-violet-600/20" : "bg-white/4"
                        )}
                      >
                        <Icon
                          size={15}
                          className={active ? "text-violet-400" : "text-gray-500"}
                        />
                      </div>
                      {label}
                    </Link>
                  );
                })}
              </nav>

              {/* Footer actions */}
              <div className="px-3 py-4 border-t border-white/7 space-y-1">
                <button
                  onClick={() => { setDrawerOpen(false); setBroadcastOpen(true); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5"
                >
                  <Bell size={15} className="text-violet-400" /> Broadcast Notifikasi
                </button>
                <button
                  onClick={signOut}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
