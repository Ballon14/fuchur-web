import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden — Admin access required" }, { status: 403 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const [serversRes, ordersRes, ticketsRes, plansRes, profilesRes] = await Promise.all([
    supabase.from("servers").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("tickets").select("*").order("created_at", { ascending: false }),
    supabase.from("plans").select("*").order("sort_order", { ascending: true }),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
  ]);

  const firstErr =
    serversRes.error || ordersRes.error || ticketsRes.error || profilesRes.error;

  let dbWarning: string | null = null;
  if (firstErr) {
    if (firstErr.code === "22P02") {
      dbWarning =
        "Kolom user_id masih bertipe UUID. Jalankan supabase/ALL_IN_ONE_MIGRATION.sql di Supabase SQL Editor.";
    } else if (
      firstErr.code === "PGRST301" ||
      firstErr.message?.toLowerCase().includes("jwt")
    ) {
      dbWarning =
        "Koneksi Clerk ↔ Supabase belum aktif. Tambahkan SUPABASE_SERVICE_ROLE_KEY di .env (paling cepat) atau aktifkan Clerk di Supabase Third-Party Auth.";
    } else {
      dbWarning = firstErr.message;
    }
  }

  const servers = serversRes.data ?? [];
  const orders = ordersRes.data ?? [];
  const tickets = ticketsRes.data ?? [];
  const plans = plansRes.data ?? [];
  const profiles = profilesRes.data ?? [];

  const totalRevenue = orders
    .filter((o) => o.status === "active" || o.status === "processing")
    .reduce((sum, o) => sum + Number(o.amount ?? 0), 0);

  return NextResponse.json({
    dbWarning,
    stats: {
      totalRevenue,
      activeServers: servers.filter((s) => s.status === "running").length,
      totalServers: servers.length,
      totalCustomers: profiles.length,
      openTickets: tickets.filter((t) => t.status === "open" || t.status === "in_progress").length,
    },
    servers,
    orders,
    tickets,
    plans,
    profiles,
  });
}
