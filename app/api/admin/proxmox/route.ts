import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin";
import { getProxmoxClusterNodes, isProxmoxConfigured } from "@/lib/proxmox";

export async function GET() {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!isProxmoxConfigured()) {
    return NextResponse.json({
      configured: false,
      nodes: [],
      message: "Proxmox API belum dikonfigurasi di .env (PROXMOX_API_URL, PROXMOX_TOKEN_ID, PROXMOX_TOKEN_SECRET).",
    });
  }

  try {
    const nodes = await getProxmoxClusterNodes();
    return NextResponse.json({ configured: true, nodes });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        nodes: [],
        error: err instanceof Error ? err.message : "Gagal terhubung ke Proxmox Cluster",
      },
      { status: 502 }
    );
  }
}
