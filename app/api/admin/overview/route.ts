import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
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
  const dbProfiles = profilesRes.data ?? [];

  // Sync & enrich customer profiles from Clerk so Customer CRM always shows real users
  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  let clerkUsers: Awaited<ReturnType<Awaited<ReturnType<typeof clerkClient>>["users"]["getUserList"]>>["data"] = [];
  try {
    const client = await clerkClient();
    const list = await client.users.getUserList({ limit: 100 });
    clerkUsers = list.data;
  } catch {
    // Fallback gracefully if Clerk user list fails
  }

  const profileMap = new Map(dbProfiles.map((p) => [p.id, p]));
  const missingUpserts: Array<{
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    role: string;
  }> = [];

  for (const cu of clerkUsers) {
    const email = cu.emailAddresses[0]?.emailAddress?.toLowerCase() ?? "";
    const metaRole = (cu.publicMetadata as { role?: string } | undefined)?.role;
    const isCuAdmin = metaRole === "admin" || (email ? adminEmails.includes(email) : false);
    const fullName =
      [cu.firstName, cu.lastName].filter(Boolean).join(" ") ||
      cu.username ||
      (email ? email.split("@")[0] : "Cloud User");

    if (!profileMap.has(cu.id)) {
      missingUpserts.push({
        id: cu.id,
        full_name: fullName,
        avatar_url: cu.imageUrl ?? null,
        role: isCuAdmin ? "admin" : "user",
      });
    }
  }

  // Persist newly discovered Clerk users to Supabase profiles when writable
  if (!dbWarning && missingUpserts.length > 0) {
    const { data: inserted } = await supabase
      .from("profiles")
      .upsert(missingUpserts, { onConflict: "id" })
      .select("*");
    if (inserted) {
      for (const row of inserted) {
        profileMap.set(row.id, row);
      }
    }
  }

  const clerkMap = new Map(clerkUsers.map((cu) => [cu.id, cu]));
  const allIds = new Set([...profileMap.keys(), ...clerkMap.keys()]);

  const profiles = Array.from(allIds).map((id) => {
    const dbRow = profileMap.get(id);
    const cu = clerkMap.get(id);
    const email = cu?.emailAddresses[0]?.emailAddress ?? null;
    const fullName =
      dbRow?.full_name ||
      (cu ? [cu.firstName, cu.lastName].filter(Boolean).join(" ") || cu.username : null) ||
      (email ? email.split("@")[0] : "Cloud Customer");
    const metaRole = (cu?.publicMetadata as { role?: string } | undefined)?.role;
    const isCuAdmin =
      dbRow?.role === "admin" ||
      metaRole === "admin" ||
      (email ? adminEmails.includes(email.toLowerCase()) : false);

    return {
      id,
      full_name: fullName,
      email,
      avatar_url: dbRow?.avatar_url ?? cu?.imageUrl ?? null,
      phone: dbRow?.phone ?? cu?.phoneNumbers[0]?.phoneNumber ?? null,
      company: dbRow?.company ?? null,
      role: isCuAdmin ? "admin" : (dbRow?.role ?? "user"),
      created_at: dbRow?.created_at ?? (cu ? new Date(cu.createdAt).toISOString() : new Date().toISOString()),
      updated_at: dbRow?.updated_at ?? new Date().toISOString(),
    };
  });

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
