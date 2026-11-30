import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { Client } from "ssh2";
import { createClient } from "@/lib/supabase/server";
import { getProxmoxVmIp, isProxmoxConfigured, parseProxmoxTarget } from "@/lib/proxmox";

const ExecSchema = z.object({
  command: z.string().min(1).max(2000),
});

function prepareCommandWithSudo(command: string, username: string, password: string): string {
  if (username === "root") return command;
  // Pipe password automatically for any `sudo` invocation (handles `sudo cmd1; sudo cmd2`)
  if (!/\bsudo\b/.test(command)) return command;
  const escapedPass = password.replace(/'/g, `'\\''`);
  return command.replace(/\bsudo\s+(?!-S\b)/g, `echo '${escapedPass}' | sudo -S -p '' `);
}

function runSshCommand(params: {
  host: string;
  username: string;
  password: string;
  command: string;
}): Promise<{ stdout: string; stderr: string; code: number }> {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        conn.end();
        reject(new Error("SSH command timed out (120s)"));
      }
    }, 120_000);

    const finalCmd = prepareCommandWithSudo(params.command, params.username, params.password);

    conn
      .on("ready", () => {
        conn.exec(finalCmd, (err, stream) => {
          if (err) {
            clearTimeout(timer);
            settled = true;
            conn.end();
            reject(err);
            return;
          }
          stream
            .on("close", (code: number) => {
              clearTimeout(timer);
              settled = true;
              conn.end();
              resolve({ stdout, stderr, code: code ?? 0 });
            })
            .on("data", (chunk: Buffer) => {
              stdout += chunk.toString("utf8");
            })
            .stderr.on("data", (chunk: Buffer) => {
              stderr += chunk.toString("utf8");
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
        readyTimeout: 8000,
      });
  });
}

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
  const parsed = ExecSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Command tidak valid" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: server } = await supabase
    .from("servers")
    .select("*")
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

  if (!targetIp || targetIp.startsWith("103.")) {
    return NextResponse.json(
      {
        error:
          "IP VM asli belum terdeteksi dari Proxmox Guest Agent. Pastikan qemu-guest-agent aktif di VM.",
      },
      { status: 503 }
    );
  }

  const primaryUser = process.env.PROXMOX_VM_SSH_USER?.trim() || "root";
  const password = process.env.PROXMOX_VM_SSH_PASSWORD?.trim() || "iqbal";
  const userCandidates = primaryUser === "root" ? ["root", "iqbal"] : [primaryUser, "root"];

  let lastErr: Error | null = null;
  for (const username of userCandidates) {
    try {
      const result = await runSshCommand({
        host: targetIp,
        username,
        password,
        command: parsed.data.command,
      });
      return NextResponse.json({
        ...result,
        ipAddress: targetIp,
        username,
      });
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error("SSH connection failed");
    }
  }

  return NextResponse.json(
    {
      error: `Gagal SSH ke ${targetIp}:22 — ${lastErr?.message ?? "Authentication/connection error"}`,
    },
    { status: 502 }
  );
}
