import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";

const AdminServerPatchSchema = z.object({
  status: z.enum(["provisioning", "running", "stopped", "rebooting", "suspended", "terminated", "error"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = AdminServerPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid server status" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: server, error } = await supabase
    .from("servers")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !server) {
    return NextResponse.json({ error: error?.message ?? "Server update failed" }, { status: 400 });
  }

  if (server.user_id) {
    await createNotification({
      supabase,
      userId: server.user_id,
      title: `Status Server ${server.hostname} Diperbarui`,
      message: `Admin mengubah status server menjadi '${server.status}'.`,
      type: server.status === "suspended" || server.status === "error" ? "warning" : "info",
      link: `/dashboard/servers/${server.id}`,
    });
  }

  return NextResponse.json({ server });
}
