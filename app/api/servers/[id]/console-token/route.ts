import crypto from "crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { getProxmoxVmIp, isProxmoxConfigured, parseProxmoxTarget } from "@/lib/proxmox";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: server } = await supabase
    .from("servers")
    .select("id, user_id, hostname, ip_address, datacenter, status")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  let resolvedIp = server.ip_address;
  const proxmoxTarget = parseProxmoxTarget(server.datacenter);
  if (proxmoxTarget && isProxmoxConfigured() && (!resolvedIp || resolvedIp.startsWith("103."))) {
    const liveIp = await getProxmoxVmIp(proxmoxTarget.node, proxmoxTarget.vmid);
    if (liveIp) {
      resolvedIp = liveIp;
      await supabase
        .from("servers")
        .update({ ip_address: liveIp, updated_at: new Date().toISOString() })
        .eq("id", server.id);
    }
  }

  const secret =
    process.env.CONSOLE_TOKEN_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    "fuchurcloud-dev-console-secret";

  const payload = {
    serverId: server.id,
    userId,
    hostname: server.hostname,
    ipAddress: resolvedIp,
    proxmox: proxmoxTarget,
    exp: Date.now() + 60_000,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const token = `${encoded}.${sig}`;

  return NextResponse.json({
    token,
    ipAddress: resolvedIp,
    wsUrl: process.env.NEXT_PUBLIC_SSH_WS_URL || null,
  });
}
