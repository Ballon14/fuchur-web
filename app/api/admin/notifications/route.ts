import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const BroadcastSchema = z.object({
  targetUserId: z.string().min(1), // "ALL" or specific user_id
  title: z.string().min(3).max(120),
  message: z.string().min(5).max(500),
  type: z.enum(["info", "success", "warning", "billing", "ticket"]).default("info"),
  link: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = BroadcastSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid notification payload" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { targetUserId, title, message, type, link } = parsed.data;

  let recipientIds: string[] = [];
  if (targetUserId === "ALL") {
    const { data: profiles } = await supabase.from("profiles").select("id");
    recipientIds = (profiles ?? []).map((p) => p.id);
    if (recipientIds.length === 0) recipientIds = [userId];
  } else {
    recipientIds = [targetUserId];
  }

  const rows = recipientIds.map((uid) => ({
    user_id: uid,
    title,
    message,
    type,
    link: link || "/dashboard",
    is_read: false,
  }));

  const { error } = await supabase.from("notifications").insert(rows);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ sentCount: rows.length });
}
