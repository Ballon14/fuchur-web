import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";

const AdminTicketReplySchema = z.object({
  status: z.enum(["open", "in_progress", "waiting", "resolved", "closed"]).optional(),
  reply: z.string().min(1).max(2000).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: messages } = await supabase
    .from("ticket_messages")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  return NextResponse.json({ messages: messages ?? [] });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = AdminTicketReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { status, reply } = parsed.data;

  const { data: ticket, error: ticketErr } = await supabase
    .from("tickets")
    .update({
      ...(status ? { status } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (ticketErr || !ticket) {
    return NextResponse.json({ error: ticketErr?.message ?? "Ticket update failed" }, { status: 400 });
  }

  if (reply) {
    await supabase.from("ticket_messages").insert({
      ticket_id: id,
      sender_id: userId,
      is_staff: true,
      content: reply,
    });
  }

  if (ticket.user_id) {
    await createNotification({
      supabase,
      userId: ticket.user_id,
      title: `Balasan Tiket: ${ticket.title}`,
      message: reply ? reply.slice(0, 120) : `Status tiket diperbarui menjadi '${ticket.status}'.`,
      type: "ticket",
      link: "/dashboard/support",
    });
  }

  return NextResponse.json({ ticket });
}
