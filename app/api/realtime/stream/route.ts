import { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { getVisitorFingerprint } from "@/lib/visitors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RealtimeChannel =
  | "notifications"
  | "tickets"
  | "servers"
  | "orders"
  | "invoices"
  | "plans"
  | "profiles"
  | "visitors";

type FingerprintMap = Partial<Record<RealtimeChannel, string>>;

async function getUserFingerprints(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string
): Promise<FingerprintMap> {
  const [notifRes, unreadRes, ticketRes, serverRes, orderRes, invoiceRes] =
    await Promise.all([
      supabase
        .from("notifications")
        .select("id, created_at", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false),
      supabase
        .from("tickets")
        .select("id, updated_at, status")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("servers")
        .select("id, updated_at, status")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("orders")
        .select("id, created_at, status")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("invoices")
        .select("id, issued_at, status", { count: "exact" })
        .eq("user_id", userId)
        .order("issued_at", { ascending: false })
        .limit(1),
    ]);

  const ticketRows = ticketRes.data ?? [];
  const ticketIds = ticketRows.map((t) => t.id);

  let latestMessageSig = "0";
  if (ticketIds.length > 0) {
    const msgRes = await supabase
      .from("ticket_messages")
      .select("id, created_at", { count: "exact" })
      .in("ticket_id", ticketIds)
      .order("created_at", { ascending: false })
      .limit(1);
    const latestMsg = msgRes.data?.[0];
    latestMessageSig = `${msgRes.count ?? 0}:${latestMsg?.id ?? ""}:${latestMsg?.created_at ?? ""}`;
  }

  const latestNotif = notifRes.data?.[0];
  const notifSig = `${notifRes.count ?? 0}:${unreadRes.count ?? 0}:${latestNotif?.id ?? ""}:${latestNotif?.created_at ?? ""}`;

  const ticketSig = `${ticketRows.length}:${ticketRows
    .slice(0, 10)
    .map((t) => `${t.id}:${t.status}:${t.updated_at}`)
    .join(",")}|msg:${latestMessageSig}`;

  const serverRows = serverRes.data ?? [];
  const serverSig = `${serverRows.length}:${serverRows
    .map((s) => `${s.id}:${s.status}:${s.updated_at}`)
    .join(",")}`;

  const orderRows = orderRes.data ?? [];
  const orderSig = `${orderRows.length}:${orderRows
    .slice(0, 10)
    .map((o) => `${o.id}:${o.status}:${o.created_at}`)
    .join(",")}`;

  const latestInv = invoiceRes.data?.[0];
  const invoiceSig = `${invoiceRes.count ?? 0}:${latestInv?.id ?? ""}:${latestInv?.status ?? ""}:${latestInv?.issued_at ?? ""}`;

  return {
    notifications: notifSig,
    tickets: ticketSig,
    servers: serverSig,
    orders: orderSig,
    invoices: invoiceSig,
  };
}

async function getAdminFingerprints(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>
): Promise<FingerprintMap> {
  const [serverRes, orderRes, ticketRes, msgRes, planRes, profileRes] =
    await Promise.all([
      supabase
        .from("servers")
        .select("id, status, updated_at", { count: "exact" })
        .order("updated_at", { ascending: false })
        .limit(10),
      supabase
        .from("orders")
        .select("id, status, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("tickets")
        .select("id, status, updated_at", { count: "exact" })
        .order("updated_at", { ascending: false })
        .limit(10),
      supabase
        .from("ticket_messages")
        .select("id, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(1),
      supabase
        .from("plans")
        .select("id, name, price_monthly, is_active", { count: "exact" })
        .order("sort_order", { ascending: true })
        .limit(10),
      supabase
        .from("profiles")
        .select("id, role, updated_at", { count: "exact" })
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

  const latestMsg = msgRes.data?.[0];
  const msgSig = `${msgRes.count ?? 0}:${latestMsg?.id ?? ""}:${latestMsg?.created_at ?? ""}`;

  return {
    servers: `${serverRes.count ?? 0}:${(serverRes.data ?? []).map((s) => `${s.id}:${s.status}:${s.updated_at}`).join(",")}`,
    orders: `${orderRes.count ?? 0}:${(orderRes.data ?? []).map((o) => `${o.id}:${o.status}:${o.created_at}`).join(",")}`,
    tickets: `${ticketRes.count ?? 0}:${(ticketRes.data ?? []).map((t) => `${t.id}:${t.status}:${t.updated_at}`).join(",")}|msg:${msgSig}`,
    plans: `${planRes.count ?? 0}:${(planRes.data ?? []).map((p) => `${p.id}:${p.name}:${p.price_monthly}:${p.is_active}`).join(",")}`,
    profiles: `${profileRes.count ?? 0}:${(profileRes.data ?? []).map((p) => `${p.id}:${p.role}:${p.updated_at}`).join(",")}`,
    visitors: getVisitorFingerprint(),
  };
}

export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope") === "admin" ? "admin" : "user";

  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (scope === "admin") {
    const adminCtx = await getAdminContext();
    if (!adminCtx.isAdmin) {
      return new Response("Forbidden", { status: 403 });
    }
  }

  const supabase = await createClient();
  if (!supabase) {
    return new Response("Database not configured", { status: 503 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      let prev: FingerprintMap | null = null;
      let tickCount = 0;
      let timer: ReturnType<typeof setInterval> | null = null;

      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal.addEventListener("abort", cleanup);

      const pollOnce = async () => {
        if (closed) return;
        try {
          const next =
            scope === "admin"
              ? await getAdminFingerprints(supabase)
              : await getUserFingerprints(supabase, userId);

          if (!prev) {
            prev = next;
            send(`event: ready\ndata: ${JSON.stringify({ scope, ts: Date.now() })}\n\n`);
            return;
          }

          const changed: RealtimeChannel[] = [];
          for (const key of Object.keys(next) as RealtimeChannel[]) {
            if (next[key] !== prev[key]) {
              changed.push(key);
            }
          }

          prev = next;

          if (changed.length > 0) {
            send(
              `event: sync\ndata: ${JSON.stringify({ channels: changed, ts: Date.now() })}\n\n`
            );
          } else {
            tickCount += 1;
            if (tickCount % 6 === 0) {
              send(`: keepalive ${Date.now()}\n\n`);
            }
          }
        } catch {
          // Non-fatal transient query error; keep stream alive
          send(`: retry-tick ${Date.now()}\n\n`);
        }
      };

      await pollOnce();
      if (!closed) {
        timer = setInterval(pollOnce, 2500);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
