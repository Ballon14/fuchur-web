"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  LayoutDashboard,
  Server,
  CreditCard,
  LifeBuoy,
  Layers,
  Users,
  ArrowLeftRight,
  LogOut,
  Zap,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const ADMIN_NAV = [
  { icon: LayoutDashboard, label: "Admin Overview", tab: "overview" },
  { icon: Server, label: "All VPS Servers", tab: "servers" },
  { icon: CreditCard, label: "Orders & Revenue", tab: "orders" },
  { icon: LifeBuoy, label: "Ticket Desk", tab: "tickets" },
  { icon: Layers, label: "VPS Plans", tab: "plans" },
  { icon: Users, label: "Customers", tab: "customers" },
];

export function AdminSidebar() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";
  const { user, signOut } = useAuth();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 hidden md:flex flex-col border-r border-cyan-500/15 bg-[#040914] z-40">
      <div className="p-5 border-b border-cyan-500/15">
        <Link href="/admin" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.45)]">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm block leading-tight">
              Fuchur<span className="text-cyan-400">Admin</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/80">
              Control Center
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
          Operations
        </p>
        {ADMIN_NAV.map(({ icon: Icon, label, tab }) => {
          const active = currentTab === tab;
          const href = tab === "overview" ? "/admin" : `/admin?tab=${tab}`;
          return (
            <Link key={tab} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer group",
                  active
                    ? "bg-cyan-500/15 text-white border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.12)]"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                )}
              >
                <Icon
                  size={17}
                  className={cn(active ? "text-cyan-400" : "text-zinc-500 group-hover:text-zinc-300")}
                />
                {label}
              </motion.div>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/[0.06] space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
            Shortcuts
          </p>
          <Link href="/dashboard?view=customer">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all">
              <ArrowLeftRight size={15} className="text-indigo-400" />
              Customer Dashboard
            </div>
          </Link>
          <Link href="/">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all">
              <Zap size={15} className="text-violet-400" />
              Public Storefront
            </div>
          </Link>
        </div>
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass border border-cyan-500/20">
          <UserButton />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {user?.fullName || "Administrator"}
            </p>
            <p className="text-[10px] text-cyan-400 font-mono uppercase">Super Admin</p>
          </div>
          <button
            onClick={signOut}
            title="Sign Out"
            className="text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
