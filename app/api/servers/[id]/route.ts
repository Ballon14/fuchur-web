import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import {
  finalizeProxmoxVmIfReady,
  getProxmoxVmIp,
  isProxmoxConfigured,
  parseProxmoxTarget,
} from "@/lib/proxmox";

const PatchServerSchema = z.object({
  hostname: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-zA-Z0-9-]+$/)
    .optional(),
  os: z.string().min(1).optional(),
});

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

  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  if (isProxmoxConfigured()) {
    const target = parseProxmoxTarget(data.datacenter);
    if (target) {
      if (data.status === "provisioning") {
        try {
          const check = await finalizeProxmoxVmIfReady(target.node, target.vmid, {
            vcpu: data.vcpu ?? 1,
            ramGb: data.ram_gb ?? 2,
          });
          if (check.ready) {
            const realIp = await getProxmoxVmIp(target.node, target.vmid);
            const { data: updated } = await supabase
              .from("servers")
              .update({
                status: "running",
                ...(realIp ? { ip_address: realIp } : {}),
                updated_at: new Date().toISOString(),
              })
              .eq("id", data.id)
              .select("*")
              .single();
            if (updated) {
              return NextResponse.json({ server: updated });
            }
          }
        } catch {
          // Keep provisioning state if VM is still locked or finalizing
        }
      } else if (!data.ip_address || data.ip_address.startsWith("103.")) {
        const realIp = await getProxmoxVmIp(target.node, target.vmid);
        if (realIp) {
          const { data: updated } = await supabase
            .from("servers")
            .update({ ip_address: realIp, updated_at: new Date().toISOString() })
            .eq("id", data.id)
            .select("*")
            .single();
          if (updated) {
            return NextResponse.json({ server: updated });
          }
        }
      }
    }
  }

  return NextResponse.json({ server: data });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = PatchServerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("servers")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Update failed" }, { status: 400 });
  }

  return NextResponse.json({ server: data });
}

export async function DELETE(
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

  const { error } = await supabase
    .from("servers")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
