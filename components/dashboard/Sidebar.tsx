"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Server, CreditCard, LifeBuoy, Settings,
  Zap, LogOut, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Server, label: "Servers", href: "/dashboard/servers" },
  { icon: CreditCard, label: "Billing", href: "/dashboard/billing" },
  { icon: LifeBuoy, label: "Support", href: "/dashboard/support" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Cloud User";
  const displayEmail = user?.email || "Account";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 hidden md:flex flex-col border-r border-white/[0.06] bg-[#060b14] z-40">
      <div className="p-5 border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            <Zap size={15} className="text-white" />
          </div>
          <span className="font-bold text-white text-base">
            Fuchur<span className="text-gradient">Cloud</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer group",
                  active
                    ? "bg-indigo-500/15 text-white border border-indigo-500/20"
                    : "text-zinc-500 hover:text-white hover:bg-white/[0.04]"
                )}
              >
                <Icon
                  size={18}
                  className={cn(active ? "text-indigo-400" : "text-zinc-600 group-hover:text-zinc-400")}
                />
                {label}
                {active && (
                  <ChevronRight size={14} className="ml-auto text-indigo-400" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass border border-white/[0.06]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{displayName}</p>
            <p className="text-xs text-zinc-600 truncate">{displayEmail}</p>
          </div>
          <button
            onClick={signOut}
            title="Sign Out"
            className="text-zinc-600 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
