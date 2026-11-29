"use client";

import { useState } from "react";
import { Save, Layers } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { useAdminData } from "@/hooks/useAdminData";
import { cn } from "@/lib/utils";

type PlanEditDraft = {
  price_monthly: string;
  price_yearly: string;
  badge: string;
  is_active: boolean;
  is_featured: boolean;
};

export default function AdminPlansPage() {
  const { loading, forbidden, dbWarning, plans, setPlans } = useAdminData();
  const [drafts, setDrafts] = useState<Record<string, PlanEditDraft>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const getDraft = (planId: string): PlanEditDraft => {
    if (drafts[planId]) return drafts[planId];
    const p = plans.find((item) => item.id === planId);
    return {
      price_monthly: String(p?.price_monthly ?? ""),
      price_yearly: String(p?.price_yearly ?? ""),
      badge: p?.badge ?? "",
      is_active: p?.is_active ?? true,
      is_featured: p?.is_featured ?? false,
    };
  };

  const updateDraft = (planId: string, patch: Partial<PlanEditDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [planId]: { ...getDraft(planId), ...patch },
    }));
  };

  const handleSavePlan = async (planId: string) => {
    const edit = getDraft(planId);
    setNotice(null);
    setSaving(planId);
    const res = await fetch(`/api/admin/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        price_monthly: Number(edit.price_monthly),
        price_yearly: edit.price_yearly ? Number(edit.price_yearly) : null,
        badge: edit.badge.trim() || null,
        is_active: edit.is_active,
        is_featured: edit.is_featured,
      }),
    });
    if (res.ok) {
      const { plan } = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === planId ? plan : p)));
      setNotice(`Paket ${plan.name} berhasil diperbarui!`);
    }
    setSaving(null);
  };

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Pricing & Plans"
      subtitle="Atur harga paket VPS dalam Rupiah (IDR), badge unggulan, dan status aktif."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {plans.map((p) => {
          const edit = getDraft(p.id);
          return (
            <div
              key={p.id}
              className={cn(
                "rounded-2xl border p-6 space-y-5 transition-all",
                edit.is_featured
                  ? "bg-[#111827] border-violet-500/40 shadow-[0_0_30px_rgba(124,58,237,0.08)]"
                  : "bg-[#111827] border-white/[0.08]"
              )}
            >
              {/* Plan header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      edit.is_featured
                        ? "bg-violet-500/15 border border-violet-500/25"
                        : "bg-white/[0.05] border border-white/[0.08]"
                    )}
                  >
                    <Layers size={18} className={edit.is_featured ? "text-violet-400" : "text-gray-500"} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{p.name}</h3>
                    <p className="text-xs text-gray-500">
                      {p.vcpu} vCPU · {p.ram_gb}GB · {p.storage_gb}GB NVMe
                    </p>
                  </div>
                </div>
                {edit.is_featured && (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider shrink-0">
                    Featured
                  </span>
                )}
              </div>

              {/* Toggles */}
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={edit.is_active}
                      onChange={(e) => updateDraft(p.id, { is_active: e.target.checked })}
                    />
                    <div
                      className={cn(
                        "w-9 h-5 rounded-full transition-colors",
                        edit.is_active ? "bg-emerald-500" : "bg-white/[0.1]"
                      )}
                    />
                    <div
                      className={cn(
                        "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                        edit.is_active ? "translate-x-4" : ""
                      )}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">
                    Aktif
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={edit.is_featured}
                      onChange={(e) => updateDraft(p.id, { is_featured: e.target.checked })}
                    />
                    <div
                      className={cn(
                        "w-9 h-5 rounded-full transition-colors",
                        edit.is_featured ? "bg-violet-500" : "bg-white/[0.1]"
                      )}
                    />
                    <div
                      className={cn(
                        "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                        edit.is_featured ? "translate-x-4" : ""
                      )}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">
                    Featured
                  </span>
                </label>
              </div>

              {/* Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Harga Bulanan (IDR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">Rp</span>
                    <input
                      type="number"
                      value={edit.price_monthly}
                      onChange={(e) => updateDraft(p.id, { price_monthly: e.target.value })}
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white font-mono outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Harga Tahunan (IDR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">Rp</span>
                    <input
                      type="number"
                      value={edit.price_yearly}
                      onChange={(e) => updateDraft(p.id, { price_yearly: e.target.value })}
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white font-mono outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Badge Label (opsional)
                  </label>
                  <input
                    type="text"
                    value={edit.badge}
                    placeholder="Contoh: POPULAR / BEST VALUE"
                    onChange={(e) => updateDraft(p.id, { badge: e.target.value })}
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-all uppercase"
                  />
                </div>
              </div>

              {/* Save button */}
              <button
                type="button"
                onClick={() => handleSavePlan(p.id)}
                disabled={saving === p.id}
                className="w-full inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer transition-colors shadow-[0_0_16px_rgba(124,58,237,0.25)]"
              >
                <Save size={15} />
                {saving === p.id ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          );
        })}
      </div>
    </AdminGuardShell>
  );
}
