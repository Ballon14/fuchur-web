import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { Client } from "ssh2";
import { createClient } from "@/lib/supabase/server";
import { getProxmoxVmIp, isProxmoxConfigured, parseProxmoxTarget } from "@/lib/proxmox";
import type { ServerMetricRow } from "@/types/database.types";

const VM_METRICS_CMD = `sh -c '
read _ u1 n1 s1 i1 w1 q1 sq1 st1 _ < /proc/stat
sleep 0.25
read _ u2 n2 s2 i2 w2 q2 sq2 st2 _ < /proc/stat
t1=$((u1+n1+s1+i1+w1+q1+sq1+st1))
t2=$((u2+n2+s2+i2+w2+q2+sq2+st2))
dt=$((t2-t1))
di=$(( (i2+w2) - (i1+w1) ))
cpu=$(awk -v dt="$dt" -v di="$di" "BEGIN { if (dt>0) printf \"%.1f\", ((dt-di)/dt)*100; else print \"0.0\" }")
ram=$(awk "/MemTotal/{t=\\$2} /MemAvailable/{a=\\$2} END{ if(t>0) printf \"%.1f\", ((t-a)/t)*100; else print \"0.0\" }" /proc/meminfo)
disk=$(df -P / | awk "NR==2{gsub(/%/,\"\",\\$5); printf \"%.1f\", \\$5}")
net=$(awk -F"[: ]+" "/eth0|ens|enp|enX/{rx+=\\$3; tx+=\\$11} END{printf \"%.0f %.0f\", rx+0, tx+0}" /proc/net/dev)
echo "$cpu $ram $disk $net"
'`;

function execVmMetricsSsh(params: {
  host: string;
  username: string;
  password: string;
}): Promise<{ cpu: number; ram: number; disk: number; rx: number; tx: number }> {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    let out = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        conn.end();
        reject(new Error("VM metrics SSH timeout"));
      }
    }, 6000);

    conn
      .on("ready", () => {
        conn.exec(VM_METRICS_CMD, (err, stream) => {
          if (err) {
            clearTimeout(timer);
            settled = true;
            conn.end();
            reject(err);
            return;
          }
          stream
            .on("close", () => {
              clearTimeout(timer);
              settled = true;
              conn.end();
              const parts = out.trim().split(/\s+/).map(Number);
              if (parts.length < 5 || parts.some((n) => Number.isNaN(n))) {
                reject(new Error(`Unexpected VM metrics output: ${out.slice(0, 80)}`));
                return;
              }
              resolve({
                cpu: Math.min(100, Math.max(0, parts[0])),
                ram: Math.min(100, Math.max(0, parts[1])),
                disk: Math.min(100, Math.max(0, parts[2])),
                rx: Math.max(0, Math.round(parts[3])),
                tx: Math.max(0, Math.round(parts[4])),
              });
            })
            .on("data", (chunk: Buffer) => {
              out += chunk.toString("utf8");
            });
        });
      })
      .on("error", (err) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(err);
        }
      })
      .connect({
        host: params.host,
        port: 22,
        username: params.username,
        password: params.password,
        readyTimeout: 4000,
      });
  });
}

async function fetchLiveVmMetrics(host: string) {
  const primaryUser = process.env.PROXMOX_VM_SSH_USER?.trim() || "root";
  const password = process.env.PROXMOX_VM_SSH_PASSWORD?.trim() || "iqbal";
  const users = primaryUser === "root" ? ["root", "iqbal"] : [primaryUser, "root"];

  let lastErr: unknown = null;
  for (const username of users) {
    try {
      return await execVmMetricsSsh({ host, username, password });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Failed to read VM metrics");
}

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
    .select("id, user_id, ip_address, datacenter, status")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  let targetIp = server.ip_address;
  const pveTarget = parseProxmoxTarget(server.datacenter);
  if (pveTarget && isProxmoxConfigured() && (!targetIp || targetIp.startsWith("103."))) {
    const liveIp = await getProxmoxVmIp(pveTarget.node, pveTarget.vmid);
    if (liveIp) {
      targetIp = liveIp;
      await supabase
        .from("servers")
        .update({ ip_address: liveIp, updated_at: new Date().toISOString() })
        .eq("id", server.id);
    }
  }

  const { data: history } = await supabase
    .from("server_metrics")
    .select("*")
    .eq("server_id", server.id)
    .order("recorded_at", { ascending: false })
    .limit(30);

  const metrics: ServerMetricRow[] = history ? [...history].reverse() : [];
  let source: "vm" | "supabase" = "supabase";

  if (server.status === "running" && targetIp && !targetIp.startsWith("103.")) {
    try {
      const vm = await fetchLiveVmMetrics(targetIp);
      const newPoint = {
        server_id: server.id,
        recorded_at: new Date().toISOString(),
        cpu_percent: vm.cpu,
        ram_percent: vm.ram,
        disk_percent: vm.disk,
        bandwidth_in: vm.rx,
        bandwidth_out: vm.tx,
      };

      const { data: inserted } = await supabase
        .from("server_metrics")
        .insert(newPoint)
        .select("*")
        .single();

      source = "vm";
      if (inserted) {
        metrics.push(inserted);
      } else {
        metrics.push({ id: Date.now(), ...newPoint });
      }
    } catch {
      // Keep stored history if VM SSH is temporarily unreachable
    }
  }

  return NextResponse.json({
    source,
    metrics: metrics.slice(-30),
  });
}
