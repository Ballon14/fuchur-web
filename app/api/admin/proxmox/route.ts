import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin";
import {
  getProxmoxClusterNodes,
  getProxmoxClusterVms,
  isProxmoxConfigured,
} from "@/lib/proxmox";

export async function GET() {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!isProxmoxConfigured()) {
    return NextResponse.json({
      configured: false,
      nodes: [],
      vms: [],
      message: "Proxmox API belum dikonfigurasi di .env.",
    });
  }

  try {
    const [nodes, vms] = await Promise.all([
      getProxmoxClusterNodes(),
      getProxmoxClusterVms().catch(() => []),
    ]);
    return NextResponse.json({ configured: true, nodes, vms });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        nodes: [],
        vms: [],
        error: err instanceof Error ? err.message : "Gagal terhubung ke Proxmox Cluster",
      },
      { status: 502 }
    );
  }
}
