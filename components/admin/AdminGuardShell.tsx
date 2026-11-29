"use client";

import { ReactNode } from "react";
import { AlertTriangle, Lock } from "lucide-react";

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
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl bg-white/[0.04]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="max-w-xl mx-auto mt-10 glass rounded-3xl border border-amber-500/25 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-5">
          <Lock size={26} className="text-amber-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Akses Khusus Admin</h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Akun kamu belum memiliki hak akses admin. Tambahkan email kamu di{" "}
          <code className="text-cyan-300">.env</code> (<code className="text-cyan-300">ADMIN_EMAILS=...</code>) atau set Clerk Public Metadata{" "}
          <code className="text-cyan-300">{`{"role": "admin"}`}</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
          <p className="text-zinc-400 text-xs mt-1">{subtitle}</p>
        </div>
        {rightSlot}
      </div>

      {dbWarning && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold mb-1">Perlu Sinkronisasi Database Supabase</p>
            <p className="text-amber-200/80">{dbWarning}</p>
          </div>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs">
          {notice}
        </div>
      )}

      {children}
    </div>
  );
}
