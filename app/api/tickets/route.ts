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

function formatDbErrorHint(code?: string, message?: string): string {
  if (code === "22P02") {
    return "Kolom user_id di Supabase masih bertipe UUID. Jalankan supabase/ALL_IN_ONE_MIGRATION.sql di Supabase SQL Editor.";
  }
  if (code === "PGRST301" || message?.toLowerCase().includes("jwt")) {
    return "Autentikasi Supabase untuk Clerk belum aktif. Tambahkan SUPABASE_SERVICE_ROLE_KEY di .env atau aktifkan Clerk di Supabase Third-Party Auth.";
  }
  return message || "Database query failed";
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ tickets: [], warning: "Supabase not configured" });
    }

    const { data: tickets, error } = await supabase
      .from("tickets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({
        tickets: [],
        warning: formatDbErrorHint(error.code, error.message),
      });
    }

    return NextResponse.json({ tickets: tickets ?? [] });
  } catch (err) {
    return NextResponse.json({
      tickets: [],
      warning: err instanceof Error ? err.message : "Failed to load tickets",
    });
  }
}

export async function POST(req: Request) {
  try {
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
        { error: formatDbErrorHint(ticketErr?.code, ticketErr?.message) },
        { status: 400 }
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
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create ticket" },
      { status: 500 }
    );
  }
}
