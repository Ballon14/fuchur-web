"use client";

import { useState } from "react";
import { Save } from "lucide-react";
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
                "rounded-2xl bg-[#070d1a]/90 border p-5 space-y-4",
                edit.is_featured ? "border-cyan-500/40" : "border-white/[0.08]"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-white font-bold text-base">{p.name}</h3>
                  <p className="text-xs text-zinc-500">
                    {p.vcpu} vCPU · {p.ram_gb}GB RAM · {p.storage_gb}GB NVMe
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edit.is_active}
                      onChange={(e) => updateDraft(p.id, { is_active: e.target.checked })}
                    />
                    Aktif
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-cyan-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={edit.is_featured}
                      onChange={(e) => updateDraft(p.id, { is_featured: e.target.checked })}
                    />
                    Featured
                  </label>
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Harga Bulanan (IDR)</label>
                  <input
                    type="number"
                    value={edit.price_monthly}
                    onChange={(e) => updateDraft(p.id, { price_monthly: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Harga Tahunan (IDR)</label>
                  <input
                    type="number"
                    value={edit.price_yearly}
                    onChange={(e) => updateDraft(p.id, { price_yearly: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Badge (opsional)</label>
                  <input
                    type="text"
                    value={edit.badge}
                    placeholder="POPULAR / BEST VALUE"
                    onChange={(e) => updateDraft(p.id, { badge: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSavePlan(p.id)}
                className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-semibold py-2.5 rounded-xl cursor-pointer"
              >
                <Save size={13} /> Simpan Perubahan
              </button>
            </div>
          );
        })}
      </div>
    </AdminGuardShell>
  );
}
