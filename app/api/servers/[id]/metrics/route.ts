import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import {
  getProxmoxVmMetrics,
  isProxmoxConfigured,
  parseProxmoxTarget,
} from "@/lib/proxmox";
import type { ServerMetricRow } from "@/types/database.types";

export async function GET(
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
    .select("id, user_id, datacenter, status")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  const { data: history } = await supabase
    .from("server_metrics")
    .select("*")
    .eq("server_id", server.id)
    .order("recorded_at", { ascending: false })
    .limit(30);

  const metrics: ServerMetricRow[] = history ? [...history].reverse() : [];
  let source: "proxmox" | "supabase" = "supabase";

  const pveTarget = parseProxmoxTarget(server.datacenter);
  if (pveTarget && isProxmoxConfigured() && server.status === "running") {
    try {
      const vm = await getProxmoxVmMetrics(pveTarget.node, pveTarget.vmid);
      const cpuPercent = Number(Math.min(100, (vm.cpu ?? 0) * 100).toFixed(1));
      const ramPercent = Number(
        Math.min(100, ((vm.mem ?? 0) / Math.max(1, vm.maxmem ?? 1)) * 100).toFixed(1)
      );
      const diskPercent = Number(
        Math.min(100, ((vm.disk ?? 0) / Math.max(1, vm.maxdisk ?? 1)) * 100).toFixed(1)
      );

      const newPoint = {
        server_id: server.id,
        recorded_at: new Date().toISOString(),
        cpu_percent: cpuPercent,
        ram_percent: ramPercent,
        disk_percent: diskPercent,
        bandwidth_in: Math.round(vm.netin ?? 0),
        bandwidth_out: Math.round(vm.netout ?? 0),
      };

      const { data: inserted } = await supabase
        .from("server_metrics")
        .insert(newPoint)
        .select("*")
        .single();

      source = "proxmox";
      if (inserted) {
        metrics.push(inserted);
      } else {
        metrics.push({ id: Date.now(), ...newPoint });
      }
    } catch {
      // Fallback to stored history if Proxmox query momentarily fails
    }
  }

  return NextResponse.json({
    source,
    metrics: metrics.slice(-30),
  });
}
