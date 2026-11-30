"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  ShieldCheck,
  CheckCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { useToast } from "@/components/ui/ToastProvider";
import type { NotificationRow } from "@/types/database.types";
import { cn, formatDate } from "@/lib/utils";

const MOBILE_NAV = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Server, label: "Servers", href: "/dashboard/servers" },
  { icon: CreditCard, label: "Billing", href: "/dashboard/billing" },
  { icon: LifeBuoy, label: "Support", href: "/dashboard/support" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function DashboardHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const initialNotifLoadRef = useRef(true);
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const toast = useToast();

  const loadNotifications = useCallback((notifyNew = false) => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          const list: NotificationRow[] = data.notifications ?? [];
          if (notifyNew && !initialNotifLoadRef.current) {
            for (const n of list) {
              if (!n.is_read && !seenNotifIdsRef.current.has(n.id)) {
                toast.info(n.title, n.message);
                break;
              }
            }
          }
          list.forEach((n) => seenNotifIdsRef.current.add(n.id));
          initialNotifLoadRef.current = false;
          setNotifications(list);
          setUnreadCount(data.unreadCount ?? 0);
        }
      })
      .catch(() => {});
  }, [toast]);

  useRealtimeSync({
    scope: "user",
    channels: ["notifications"],
    onSync: () => loadNotifications(true),
  });

  useEffect(() => {
    loadNotifications(false);
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.isAdmin) setIsAdmin(true);
      })
      .catch(() => {});
  }, [pathname, loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
  };

  const handleNotificationClick = async (notif: NotificationRow) => {
    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: notif.id }),
      }).catch(() => {});
    }
    setNotifOpen(false);
    if (notif.link) {
      router.push(notif.link);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/dashboard/servers?q=${encodeURIComponent(q)}` : "/dashboard/servers");
  };

  const renderNotifIcon = (type: string) => {
    if (type === "success") return <CheckCircle2 size={15} className="text-emerald-400" />;
    if (type === "warning") return <AlertTriangle size={15} className="text-amber-400" />;
    if (type === "billing") return <CreditCard size={15} className="text-cyan-400" />;
    if (type === "ticket") return <LifeBuoy size={15} className="text-violet-400" />;
    return <Info size={15} className="text-indigo-400" />;
  };

  const navItems = isAdmin
    ? [...MOBILE_NAV, { icon: ShieldCheck, label: "Admin Console", href: "/admin" }]
    : MOBILE_NAV;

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

          <form onSubmit={handleSearch} className="flex-1 relative max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari server atau IP (Enter)..."
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500/40 transition-colors"
            />
          </form>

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

            {/* Notification Bell + Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) loadNotifications();
                }}
                className="relative w-10 h-10 glass border border-white/[0.06] hover:border-indigo-500/30 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(99,102,241,0.7)]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0b101b]/95 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">Notifikasi</span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                            {unreadCount} baru
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          <CheckCheck size={13} /> Tandai dibaca
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.04]">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell size={22} className="text-zinc-700 mx-auto mb-2" />
                          <p className="text-xs text-zinc-500">Belum ada notifikasi baru.</p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={cn(
                              "w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer",
                              !n.is_read && "bg-indigo-500/[0.06]"
                            )}
                          >
                            <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
                              {renderNotifIcon(n.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-white truncate">
                                  {n.title}
                                </p>
                                {!n.is_read && (
                                  <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                                {n.message}
                              </p>
                              <p className="text-[10px] text-zinc-600 mt-1">
                                {formatDate(n.created_at)}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
                {navItems.map(({ icon: Icon, label, href }) => {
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
