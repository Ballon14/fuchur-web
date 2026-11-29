"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Server,
  CreditCard,
  LifeBuoy,
  Layers,
  Users,
  ArrowLeftRight,
  LogOut,
  Zap,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const ADMIN_NAV = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin", description: "KPI & analytics" },
  { icon: Server, label: "VPS Fleet", href: "/admin/servers", description: "Kelola semua server" },
  { icon: CreditCard, label: "Orders", href: "/admin/orders", description: "Transaksi & revenue" },
  { icon: LifeBuoy, label: "Ticket Desk", href: "/admin/tickets", description: "Support pelanggan" },
  { icon: Layers, label: "Plans", href: "/admin/plans", description: "Harga & paket IDR" },
  { icon: Users, label: "Customers", href: "/admin/customers", description: "CRM pelanggan" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 hidden md:flex flex-col bg-[#0d1424] border-r border-white/[0.07] z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/[0.07]">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] group-hover:shadow-[0_0_28px_rgba(124,58,237,0.6)] transition-shadow">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm block leading-tight">
              FuchurCloud
            </span>
            <span className="text-[10px] font-medium text-violet-400 uppercase tracking-widest">
              Admin Panel
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
          Management
        </p>
        {ADMIN_NAV.map(({ icon: Icon, label, href, description }) => {
          const active =
            href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link key={href} href={href}>
              <div
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer group",
                  active
                    ? "bg-violet-600/15 text-white border border-violet-500/25"
                    : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    active
                      ? "bg-violet-600/20"
                      : "bg-white/[0.04] group-hover:bg-white/[0.07]"
                  )}
                >
                  <Icon
                    size={16}
                    className={cn(
                      active ? "text-violet-400" : "text-gray-500 group-hover:text-gray-300"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm leading-tight", active ? "text-white font-semibold" : "")}>
                    {label}
                  </p>
                  <p className="text-[10px] text-gray-600 leading-tight mt-0.5 truncate">
                    {description}
                  </p>
                </div>
                {active && (
                  <ChevronRight size={14} className="text-violet-400 shrink-0" />
                )}
              </div>
            </Link>
          );
        })}

        {/* Divider */}
        <div className="pt-4 mt-4 border-t border-white/[0.06] space-y-0.5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
            Navigasi
          </p>
          <Link href="/dashboard?view=customer">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center">
                <ArrowLeftRight size={15} className="text-indigo-400" />
              </div>
              <span>Customer View</span>
            </div>
          </Link>
          <Link href="/">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center">
                <Zap size={15} className="text-amber-400" />
              </div>
              <span>Public Storefront</span>
            </div>
          </Link>
        </div>
      </nav>

      {/* User Footer */}
      <div className="px-3 py-4 border-t border-white/[0.07]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <UserButton />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user?.fullName || "Administrator"}
            </p>
            <p className="text-[10px] text-violet-400 font-medium uppercase tracking-wider">Super Admin</p>
          </div>
          <button
            onClick={signOut}
            title="Sign Out"
            className="p-1.5 rounded-lg text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
