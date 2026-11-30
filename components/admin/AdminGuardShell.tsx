"use client";

import { ReactNode, useEffect } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface AdminGuardShellProps {
  loading: boolean;
  forbidden: boolean;
  dbWarning: string | null;
  notice?: string | null;
  title: string;
  subtitle: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function AdminGuardShell({
  loading,
  forbidden,
  dbWarning,
  notice,
  title,
  subtitle,
  rightSlot,
  children,
}: AdminGuardShellProps) {
  const toast = useToast();

  useEffect(() => {
    if (!notice) return;
    if (notice.startsWith("Gagal") || notice.startsWith("✗")) {
      toast.error(notice.replace(/^✗\s*/, ""));
    } else {
      toast.success(notice.replace(/^✓\s*/, ""));
    }
  }, [notice, toast]);
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        {/* Skeleton header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-7 w-48 rounded-lg bg-white/6" />
            <div className="h-4 w-72 rounded-lg bg-white/4" />
          </div>
          <div className="h-10 w-36 rounded-xl bg-white/4" />
        </div>
        {/* Skeleton cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-white/4" />
          ))}
        </div>
        {/* Skeleton table */}
        <div className="h-72 rounded-2xl bg-white/4" />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="rounded-2xl bg-[#111827] border border-amber-500/20 p-10 shadow-[0_0_40px_rgba(0,0,0,0.4)]">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mx-auto mb-6">
            <Lock size={28} className="text-amber-400" />
          </div>
          <h1 className="text-xl font-bold text-white mb-3">Akses Ditolak</h1>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            Akun kamu tidak memiliki hak akses Admin. Tambahkan email di{" "}
            <code className="text-violet-300 bg-violet-500/10 px-1.5 py-0.5 rounded">.env</code>{" "}
            (
            <code className="text-violet-300 bg-violet-500/10 px-1.5 py-0.5 rounded">ADMIN_EMAILS=...</code>
            ) atau set Clerk Public Metadata{" "}
            <code className="text-violet-300 bg-violet-500/10 px-1.5 py-0.5 rounded">{`{"role":"admin"}`}</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
          <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
        </div>
        {rightSlot}
      </div>

      {/* DB Warning */}
      {dbWarning && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/8 border border-amber-500/25 text-amber-300">
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-amber-200 mb-0.5">Perlu Konfigurasi Database</p>
            <p className="text-xs text-amber-300/80 leading-relaxed">{dbWarning}</p>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
