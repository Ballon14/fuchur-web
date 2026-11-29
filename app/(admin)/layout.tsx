import { ReactNode, Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#020612]">
      <Suspense fallback={<div className="w-64 hidden md:block bg-[#040914]" />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex-1 flex flex-col min-w-0 ml-0 md:ml-64">
        <Suspense fallback={<div className="h-16 bg-[#040914]" />}>
          <AdminHeader />
        </Suspense>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
