import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";
import { controlProxmoxVm, isProxmoxConfigured, parseProxmoxTarget } from "@/lib/proxmox";

const ActionSchema = z.object({
  action: z.enum(["start", "stop", "restart", "reinstall"]),
  os: z.string().optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const { action, os } = parsed.data;
  const nextStatus = action === "stop" ? "stopped" : "running";

  const { data: existingServer } = await supabase
    .from("servers")
    .select("id, datacenter")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!existingServer) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  if (action !== "reinstall" && isProxmoxConfigured()) {
    const target = parseProxmoxTarget(existingServer.datacenter);
    if (target) {
      await controlProxmoxVm(target.node, target.vmid, action);
    }
  }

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
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Action failed" }, { status: 400 });
  }

  await createNotification({
    supabase,
    userId,
    title: `Server ${data.hostname}: ${action}`,
    message: `Aksi '${action}' berhasil dijalankan. Status saat ini: ${data.status}.`,
    type: action === "stop" ? "warning" : "info",
    link: `/dashboard/servers/${data.id}`,
  });

  return NextResponse.json({ server: data, action });
}
