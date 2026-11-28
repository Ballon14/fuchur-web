import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const ActionSchema = z.object({
  action: z.enum(["start", "stop", "restart", "reinstall"]),
  os: z.string().optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const parsed = ActionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid server action" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { action, os } = parsed.data;
  const nextStatus = action === "stop" ? "stopped" : "running";

  const updatePayload: {
    status: "running" | "stopped";
    updated_at: string;
    os?: string;
  } = {
    status: nextStatus,
    updated_at: new Date().toISOString(),
  };

  if (action === "reinstall" && os) {
    updatePayload.os = os;
  }

  const { data, error } = await supabase
    .from("servers")
    .update(updatePayload)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Action failed" }, { status: 400 });
  }

  return NextResponse.json({ server: data, action });
}
