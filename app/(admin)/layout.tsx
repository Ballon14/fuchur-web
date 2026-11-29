import { ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#02050e] relative overflow-x-hidden">
      {/* Ambient NOC grid + radial glows */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,182,212,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.7) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="fixed top-0 right-1/4 w-[500px] h-[300px] bg-cyan-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/3 w-[450px] h-[280px] bg-emerald-500/[0.04] rounded-full blur-[120px] pointer-events-none" />

      <Suspense fallback={<div className="w-68 hidden md:block bg-[#040914]" />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex-1 flex flex-col min-w-0 ml-0 md:ml-68 relative z-10">
        <Suspense fallback={<div className="h-16 bg-[#040914]" />}>
          <AdminHeader />
        </Suspense>
        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
