"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Building2, Phone, Save, CheckCircle2 } from "lucide-react";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const { isConfigured } = getSupabaseEnv();
    if (!isConfigured || !user) return;

    const supabase = createClient();
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setFullName(data.full_name ?? "");
          setCompany(data.company ?? "");
          setPhone(data.phone ?? "");
        } else {
          setFullName((user.user_metadata?.full_name as string | undefined) ?? "");
        }
      });
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);

    const supabase = createClient();
    await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      company,
      phone,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account Settings</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage your profile and billing contact details</p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 size={15} />
          Profile settings saved!
        </div>
      )}

      <form onSubmit={handleSave} className="glass rounded-2xl border border-white/[0.08] p-6 space-y-5">
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email ?? ""}
            className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-zinc-500 outline-none cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1.5">
            <User size={13} className="text-indigo-400" /> Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1.5">
              <Building2 size={13} className="text-cyan-400" /> Company
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Cloud Inc."
              className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1.5">
              <Phone size={13} className="text-emerald-400" /> Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62 812..."
              className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none"
            />
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={saving}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-6 py-3 rounded-xl cursor-pointer disabled:opacity-50"
        >
          <Save size={15} />
          {saving ? "Saving..." : "Save Changes"}
        </motion.button>
      </form>
    </div>
  );
}
