import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ servers: [], warning: "Supabase not configured" });
    }

    const { data, error } = await supabase
      .from("servers")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ servers: [], warning: error.message });
    }

    return NextResponse.json({ servers: data ?? [] });
  } catch (err) {
    return NextResponse.json({
      servers: [],
      warning: err instanceof Error ? err.message : "Failed to load servers",
    });
  }
}
