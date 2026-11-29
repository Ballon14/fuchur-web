"use client";

import { useState } from "react";
import { Save, Layers, Plus, X, AlertCircle, Trash2 } from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { useAdminData } from "@/hooks/useAdminData";
import { cn } from "@/lib/utils";

type PlanEditDraft = {
  name: string;
  tagline: string;
  price_monthly: string;
  price_yearly: string;
  vcpu: string;
  ram_gb: string;
  storage_gb: string;
  bandwidth_tb: string;
  badge: string;
  sort_order: string;
  is_active: boolean;
  is_featured: boolean;
};

type NewPlanForm = {
  name: string;
  slug: string;
  tagline: string;
  price_monthly: string;
  price_yearly: string;
  vcpu: string;
  ram_gb: string;
  storage_gb: string;
  bandwidth_tb: string;
  badge: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: string;
};

const EMPTY_NEW_PLAN: NewPlanForm = {
  name: "",
  slug: "",
  tagline: "",
  price_monthly: "",
  price_yearly: "",
  vcpu: "1",
  ram_gb: "2",
  storage_gb: "40",
  bandwidth_tb: "1",
  badge: "",
  is_active: true,
  is_featured: false,
  sort_order: "99",
};

export default function AdminPlansPage() {
  const { loading, forbidden, dbWarning, plans, setPlans } = useAdminData();
  const [drafts, setDrafts] = useState<Record<string, PlanEditDraft>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlan, setNewPlan] = useState<NewPlanForm>(EMPTY_NEW_PLAN);
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const getDraft = (planId: string): PlanEditDraft => {
    if (drafts[planId]) return drafts[planId];
    const p = plans.find((item) => item.id === planId);
    return {
      name: p?.name ?? "",
      tagline: p?.tagline ?? "",
      price_monthly: String(p?.price_monthly ?? ""),
      price_yearly: String(p?.price_yearly ?? ""),
      vcpu: String(p?.vcpu ?? 1),
      ram_gb: String(p?.ram_gb ?? 2),
      storage_gb: String(p?.storage_gb ?? 40),
      bandwidth_tb: p?.bandwidth_tb != null ? String(p.bandwidth_tb) : "",
      badge: p?.badge ?? "",
      sort_order: String(p?.sort_order ?? 1),
      is_active: p?.is_active ?? true,
      is_featured: p?.is_featured ?? false,
    };
  };

  const updateDraft = (planId: string, patch: Partial<PlanEditDraft>) => {
    setDrafts((prev) => ({ ...prev, [planId]: { ...getDraft(planId), ...patch } }));
  };

  const handleSavePlan = async (planId: string) => {
    const edit = getDraft(planId);
    setNotice(null);
    setSaving(planId);
    const res = await fetch(`/api/admin/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: edit.name.trim(),
        tagline: edit.tagline.trim(),
        price_monthly: Number(edit.price_monthly),
        price_yearly: edit.price_yearly ? Number(edit.price_yearly) : null,
        vcpu: Number(edit.vcpu),
        ram_gb: Number(edit.ram_gb),
        storage_gb: Number(edit.storage_gb),
        bandwidth_tb: edit.bandwidth_tb ? Number(edit.bandwidth_tb) : null,
        badge: edit.badge.trim() || null,
        sort_order: Number(edit.sort_order) || 1,
        is_active: edit.is_active,
        is_featured: edit.is_featured,
      }),
    });
    if (res.ok) {
      const { plan } = await res.json();
      setPlans((prev) =>
        prev
          .map((p) => (p.id === planId ? plan : p))
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setNotice(`Paket "${plan.name}" berhasil diperbarui!`);
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice(`Gagal memperbarui paket: ${data.error ?? "Unknown error"}`);
    }
    setSaving(null);
  };

  const handleDeletePlan = async (planId: string, planName: string) => {
    if (!window.confirm(`Hapus paket "${planName}" dari daftar?`)) return;
    setNotice(null);
    setSaving(planId);
    const res = await fetch(`/api/admin/plans/${planId}`, { method: "DELETE" });
    if (res.ok) {
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      setNotice(`Paket "${planName}" berhasil dihapus.`);
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice(
        `Gagal menghapus: ${
          data.error ?? "Paket mungkin sudah dipakai di transaksi; matikan toggle Aktif saja."
        }`
      );
    }
    setSaving(null);
  };

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAdding(true);

    const autoSlug =
      newPlan.slug.trim() ||
      newPlan.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const finalSlug = autoSlug.startsWith("vps-") ? autoSlug : `vps-${autoSlug}`;

    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPlan.name.trim(),
        slug: finalSlug,
        tagline: newPlan.tagline.trim() || `${newPlan.name} VPS plan`,
        price_monthly: Number(newPlan.price_monthly),
        price_yearly: newPlan.price_yearly ? Number(newPlan.price_yearly) : null,
        vcpu: Number(newPlan.vcpu),
        ram_gb: Number(newPlan.ram_gb),
        storage_gb: Number(newPlan.storage_gb),
        bandwidth_tb: newPlan.bandwidth_tb ? Number(newPlan.bandwidth_tb) : null,
        badge: newPlan.badge.trim() || null,
        is_active: newPlan.is_active,
        is_featured: newPlan.is_featured,
        sort_order: Number(newPlan.sort_order) || 99,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setPlans((prev) =>
        [...prev, data.plan].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setShowAddModal(false);
      setNewPlan(EMPTY_NEW_PLAN);
      setNotice(`Paket baru "${data.plan.name}" berhasil ditambahkan!`);
    } else {
      setAddError(data.error ?? "Gagal menambahkan paket.");
    }
    setAdding(false);
  };

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Pricing & Plans"
      subtitle={`Kelola paket VPS (${plans.length} paket): edit nama, spek, harga IDR, tambah paket baru, atau hapus.`}
      rightSlot={
        <button
          type="button"
          onClick={() => {
            setShowAddModal(true);
            setAddError(null);
          }}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl cursor-pointer transition-colors shadow-[0_0_16px_rgba(124,58,237,0.25)]"
        >
          <Plus size={16} />
          Tambah Paket
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {plans.map((p) => {
          const edit = getDraft(p.id);
          return (
            <div
              key={p.id}
              className={cn(
                "rounded-2xl border p-6 space-y-4 transition-all",
                edit.is_featured
                  ? "bg-[#111827] border-violet-500/40 shadow-[0_0_30px_rgba(124,58,237,0.08)]"
                  : "bg-[#111827] border-white/[0.08]"
              )}
            >
              {/* Plan header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      edit.is_featured
                        ? "bg-violet-500/15 border border-violet-500/25"
                        : "bg-white/[0.05] border border-white/[0.08]"
                    )}
                  >
                    <Layers
                      size={18}
                      className={edit.is_featured ? "text-violet-400" : "text-gray-500"}
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-white truncate">
                      {edit.name || p.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono truncate">{p.slug}</p>
                  </div>
                </div>
                {edit.is_featured && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider shrink-0">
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

              {/* Name & Tagline */}
              <div className="grid grid-cols-1 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Nama Paket
                  </label>
                  <input
                    type="text"
                    value={edit.name}
                    onChange={(e) => updateDraft(p.id, { name: e.target.value })}
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-3.5 py-2 text-sm text-white outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={edit.tagline}
                    onChange={(e) => updateDraft(p.id, { tagline: e.target.value })}
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-3.5 py-2 text-xs text-gray-200 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: "vcpu" as const, label: "vCPU" },
                  { key: "ram_gb" as const, label: "RAM GB" },
                  { key: "storage_gb" as const, label: "NVMe GB" },
                  { key: "bandwidth_tb" as const, label: "BW TB" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-[10px] font-medium text-gray-500 mb-1">
                      {label}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={edit[key]}
                      onChange={(e) => updateDraft(p.id, { [key]: e.target.value })}
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Prices */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Bulanan (IDR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-gray-500">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={edit.price_monthly}
                      onChange={(e) => updateDraft(p.id, { price_monthly: e.target.value })}
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl pl-8 pr-2.5 py-2 text-xs text-white font-mono outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Tahunan (IDR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-gray-500">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={edit.price_yearly}
                      onChange={(e) => updateDraft(p.id, { price_yearly: e.target.value })}
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl pl-8 pr-2.5 py-2 text-xs text-white font-mono outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Badge & Sort Order */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={edit.badge}
                    placeholder="POPULAR"
                    onChange={(e) => updateDraft(p.id, { badge: e.target.value })}
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-3 py-2 text-xs text-white uppercase outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Urutan
                  </label>
                  <input
                    type="number"
                    value={edit.sort_order}
                    onChange={(e) => updateDraft(p.id, { sort_order: e.target.value })}
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>

              {/* Save & Delete */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSavePlan(p.id)}
                  disabled={saving === p.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer transition-colors shadow-[0_0_16px_rgba(124,58,237,0.2)]"
                >
                  <Save size={15} />
                  {saving === p.id ? "Menyimpan..." : "Simpan"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePlan(p.id, edit.name || p.name)}
                  disabled={saving === p.id}
                  title="Hapus Paket"
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}

        {/* Add new plan card placeholder */}
        <button
          type="button"
          onClick={() => {
            setShowAddModal(true);
            setAddError(null);
          }}
          className="rounded-2xl border-2 border-dashed border-white/[0.1] hover:border-violet-500/40 bg-transparent hover:bg-violet-500/5 p-6 flex flex-col items-center justify-center gap-3 text-gray-600 hover:text-violet-400 transition-all cursor-pointer min-h-[260px] group"
        >
          <div className="w-12 h-12 rounded-xl bg-white/[0.04] group-hover:bg-violet-500/10 border border-dashed border-white/[0.1] group-hover:border-violet-500/30 flex items-center justify-center transition-all">
            <Plus size={20} />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold">Tambah Paket Baru</p>
            <p className="text-xs mt-0.5 text-gray-700 group-hover:text-gray-500">
              Klik untuk menambah paket VPS
            </p>
          </div>
        </button>
      </div>

      {/* Add Plan Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#111827] border border-white/[0.1] shadow-[0_25px_70px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#1a2234]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
                  <Plus size={17} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Tambah Paket VPS Baru</h2>
                  <p className="text-xs text-gray-500">Paket akan disimpan langsung ke Supabase</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddPlan} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {addError && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
                  {addError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Nama Paket <span className="text-rose-400">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={newPlan.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      const autoSlug = name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "");
                      setNewPlan((p) => ({ ...p, name, slug: autoSlug }));
                    }}
                    placeholder="Contoh: Business Pro"
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-600 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Slug (auto)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-600">
                      vps-
                    </span>
                    <input
                      type="text"
                      value={newPlan.slug}
                      onChange={(e) =>
                        setNewPlan((p) => ({
                          ...p,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                        }))
                      }
                      placeholder="business-pro"
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-300 font-mono placeholder:text-gray-700 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Tagline</label>
                <input
                  type="text"
                  value={newPlan.tagline}
                  onChange={(e) => setNewPlan((p) => ({ ...p, tagline: e.target.value }))}
                  placeholder="Deskripsi singkat paket"
                  className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-600 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Harga Bulanan IDR <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                      Rp
                    </span>
                    <input
                      required
                      type="number"
                      min="1000"
                      value={newPlan.price_monthly}
                      onChange={(e) => setNewPlan((p) => ({ ...p, price_monthly: e.target.value }))}
                      placeholder="99000"
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white font-mono placeholder:text-gray-600 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Harga Tahunan IDR
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={newPlan.price_yearly}
                      onChange={(e) => setNewPlan((p) => ({ ...p, price_yearly: e.target.value }))}
                      placeholder="948000"
                      className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white font-mono placeholder:text-gray-600 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 mb-2">Spesifikasi Server</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: "vcpu", label: "vCPU (core)", placeholder: "1" },
                    { key: "ram_gb", label: "RAM (GB)", placeholder: "2" },
                    { key: "storage_gb", label: "NVMe (GB)", placeholder: "40" },
                    { key: "bandwidth_tb", label: "BW (TB)", placeholder: "1" },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <label className="block text-[11px] text-gray-600 mb-1">{label}</label>
                      <input
                        type="number"
                        min="1"
                        value={newPlan[key as keyof NewPlanForm] as string}
                        onChange={(e) => setNewPlan((p) => ({ ...p, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-3 py-2.5 text-sm text-white font-mono placeholder:text-gray-700 outline-none transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={newPlan.badge}
                    onChange={(e) =>
                      setNewPlan((p) => ({ ...p, badge: e.target.value.toUpperCase() }))
                    }
                    placeholder="POPULAR / BEST VALUE"
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-4 py-2.5 text-sm text-white uppercase placeholder:text-gray-600 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Urutan (sort_order)
                  </label>
                  <input
                    type="number"
                    value={newPlan.sort_order}
                    onChange={(e) => setNewPlan((p) => ({ ...p, sort_order: e.target.value }))}
                    placeholder="99"
                    className="w-full bg-[#0d1424] border border-white/[0.1] focus:border-violet-500/60 rounded-xl px-4 py-2.5 text-sm text-white font-mono outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={newPlan.is_active}
                      onChange={(e) => setNewPlan((p) => ({ ...p, is_active: e.target.checked }))}
                    />
                    <div
                      className={cn(
                        "w-9 h-5 rounded-full transition-colors",
                        newPlan.is_active ? "bg-emerald-500" : "bg-white/[0.1]"
                      )}
                    />
                    <div
                      className={cn(
                        "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                        newPlan.is_active ? "translate-x-4" : ""
                      )}
                    />
                  </div>
                  <span className="text-sm text-gray-300">Aktif (tampil di storefront)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={newPlan.is_featured}
                      onChange={(e) =>
                        setNewPlan((p) => ({ ...p, is_featured: e.target.checked }))
                      }
                    />
                    <div
                      className={cn(
                        "w-9 h-5 rounded-full transition-colors",
                        newPlan.is_featured ? "bg-violet-500" : "bg-white/[0.1]"
                      )}
                    />
                    <div
                      className={cn(
                        "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                        newPlan.is_featured ? "translate-x-4" : ""
                      )}
                    />
                  </div>
                  <span className="text-sm text-gray-300">Featured (highlight)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer transition-colors shadow-[0_0_16px_rgba(124,58,237,0.3)]"
                >
                  <Plus size={15} />
                  {adding ? "Menyimpan..." : "Tambah Paket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminGuardShell>
  );
}
