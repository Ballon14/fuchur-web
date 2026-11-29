import { ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#0a0f1e] relative overflow-x-hidden">
      {/* Subtle ambient gradient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 70% 10%, rgba(124,58,237,0.06) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at 10% 80%, rgba(99,102,241,0.04) 0%, transparent 70%)",
        }}
      />

      <Suspense fallback={<div className="w-64 hidden md:block bg-[#0d1424]" />}>
        <AdminSidebar />
      </Suspense>

      <div className="flex-1 flex flex-col min-w-0 ml-0 md:ml-64 relative z-10">
        <Suspense fallback={<div className="h-14 bg-[#0d1424]" />}>
          <AdminHeader />
        </Suspense>
        <main className="flex-1 p-5 sm:p-7">{children}</main>
      </div>
    </div>
  );
}
