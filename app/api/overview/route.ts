import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({
      servers: [],
      orders: [],
      invoices: [],
      tickets: [],
    });
  }

  const [srv, ord, inv, tkt] = await Promise.all([
    supabase
      .from("servers")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("*")
      .eq("user_id", userId)
      .order("issued_at", { ascending: false }),
    supabase
      .from("tickets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    servers: srv.data ?? [],
    orders: ord.data ?? [],
    invoices: inv.data ?? [],
    tickets: tkt.data ?? [],
  });
}
