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
  Radio,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const ADMIN_NAV = [
  { icon: LayoutDashboard, label: "Executive NOC", tab: "overview" },
  { icon: Server, label: "All VPS Fleet", tab: "servers" },
  { icon: CreditCard, label: "Orders & Revenue", tab: "orders" },
  { icon: LifeBuoy, label: "Ticket Desk", tab: "tickets" },
  { icon: Layers, label: "Pricing & Plans", tab: "plans" },
  { icon: Users, label: "Customers CRM", tab: "customers" },
];

export function AdminSidebar() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";
  const { user, signOut } = useAuth();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-68 hidden md:flex flex-col border-r border-cyan-500/15 bg-[#030814]/95 backdrop-blur-xl z-40">
      <div className="p-5 border-b border-cyan-500/15">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-500 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.45)] group-hover:shadow-[0_0_35px_rgba(6,182,212,0.65)] transition-shadow">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-base block leading-tight tracking-tight">
              Fuchur<span className="text-cyan-400">Ops</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400/90">
              Admin Control Plane
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        <p className="px-3 pt-1 pb-2 text-[10px] font-mono font-semibold uppercase tracking-widest text-zinc-600">
          Command Modules
        </p>
        {ADMIN_NAV.map(({ icon: Icon, label, tab }) => {
          const active = currentTab === tab;
          const href = tab === "overview" ? "/admin" : `/admin?tab=${tab}`;
          return (
            <Link key={tab} href={href}>
              <motion.div
                whileHover={{ x: 3 }}
                className={cn(
                  "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer group",
                  active
                    ? "bg-gradient-to-r from-cyan-500/20 to-emerald-500/10 text-white border border-cyan-500/35 shadow-[0_0_20px_rgba(6,182,212,0.12)]"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                )}
                <Icon
                  size={17}
                  className={cn(active ? "text-cyan-400" : "text-zinc-500 group-hover:text-zinc-300")}
                />
                <span>{label}</span>
              </motion.div>
            </Link>
          );
        })}

        {/* Cluster Telemetry Mini Widget */}
        <div className="pt-5 mt-5 border-t border-white/[0.06]">
          <div className="rounded-2xl bg-black/40 border border-cyan-500/15 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Radio size={12} className="text-emerald-400 animate-pulse" />
                Core Mesh
              </span>
              <span className="text-emerald-400">99.99% SLA</span>
            </div>
            {[
              { node: "AP-SG1", ping: "12ms", pct: "w-[82%]" },
              { node: "EU-FRA", ping: "36ms", pct: "w-[64%]" },
              { node: "US-NYC", ping: "48ms", pct: "w-[55%]" },
            ].map((c) => (
              <div key={c.node} className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                  <span>{c.node}</span>
                  <span className="text-cyan-400">{c.ping}</span>
                </div>
                <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 ${c.pct}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-white/[0.06] space-y-1">
          <p className="px-3 pb-1 text-[10px] font-mono font-semibold uppercase tracking-widest text-zinc-600">
            Workspace Switch
          </p>
          <Link href="/dashboard?view=customer">
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all">
              <ArrowLeftRight size={15} className="text-indigo-400" />
              Customer Dashboard
            </div>
          </Link>
          <Link href="/">
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all">
              <Zap size={15} className="text-violet-400" />
              Public Storefront
            </div>
          </Link>
        </div>
      </nav>

      <div className="p-3.5 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-cyan-500/20">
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
