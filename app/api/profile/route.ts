import { NextResponse } from "next/server";
import { z } from "zod";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminContext } from "@/lib/admin";

const ProfileSchema = z.object({
  full_name: z.string().max(120).optional(),
  company: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
});

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ isAdmin }, supabase, user] = await Promise.all([
    getAdminContext(),
    createClient(),
    currentUser(),
  ]);
  const fallbackName = user?.fullName ?? user?.firstName ?? "";

  if (!supabase) {
    return NextResponse.json({
      isAdmin,
      profile: { id: userId, full_name: fallbackName, company: "", phone: "", role: isAdmin ? "admin" : "user" },
    });
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (!data && user) {
    const { data: synced } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name: fallbackName || user.emailAddresses[0]?.emailAddress?.split("@")[0] || "Cloud User",
          avatar_url: user.imageUrl ?? null,
          role: isAdmin ? "admin" : "user",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select("*")
      .maybeSingle();

    if (synced) {
      return NextResponse.json({ isAdmin, profile: synced });
    }
  }

  return NextResponse.json({
    isAdmin,
    profile: data ?? {
      id: userId,
      full_name: fallbackName,
      company: "",
      phone: "",
      role: isAdmin ? "admin" : "user",
    },
  });
}

export async function PUT(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: userId,
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
