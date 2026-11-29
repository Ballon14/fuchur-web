import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";

const CreateTicketSchema = z.object({
  title: z.string().min(4).max(150),
  category: z.enum(["technical", "billing", "sales", "general"]),
  priority: z.enum(["low", "medium", "high", "critical"]),
  message: z.string().min(10).max(2000),
  serverId: z.string().uuid().optional().nullable(),
});

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data: tickets, error } = await supabase
    .from("tickets")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tickets: tickets ?? [] });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = CreateTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid ticket payload" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { title, category, priority, message, serverId } = parsed.data;

  const { data: ticket, error: ticketErr } = await supabase
    .from("tickets")
    .insert({
      user_id: userId,
      server_id: serverId ?? null,
      title,
      category,
      priority,
      status: "open",
    })
    .select("*")
    .single();

  if (ticketErr || !ticket) {
    return NextResponse.json(
      { error: ticketErr?.message ?? "Failed to create ticket" },
      { status: 500 }
    );
  }

  await supabase.from("ticket_messages").insert({
    ticket_id: ticket.id,
    sender_id: userId,
    is_staff: false,
    content: message,
  });

  await createNotification({
    supabase,
    userId,
    title: "Tiket Support Dibuat",
    message: `Tiket "${title}" (${priority}) telah masuk antrean tim engineer.`,
    type: "ticket",
    link: "/dashboard/support",
  });

  return NextResponse.json({ ticket });
}
