import { NextResponse } from "next/server";
import { z } from "zod";
import { clerkClient } from "@clerk/nextjs/server";
import { getAdminContext } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const AdminCustomerPatchSchema = z.object({
  role: z.enum(["user", "admin"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, userId } = await getAdminContext();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = AdminCustomerPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  // Sync role to Clerk publicMetadata as well
  let email: string | null = null;
  let fallbackName = "Cloud Customer";
  let avatarUrl: string | null = null;
  try {
    const client = await clerkClient();
    const cu = await client.users.getUser(id);
    email = cu.emailAddresses[0]?.emailAddress ?? null;
    fallbackName =
      [cu.firstName, cu.lastName].filter(Boolean).join(" ") ||
      cu.username ||
      (email ? email.split("@")[0] : "Cloud Customer");
    avatarUrl = cu.imageUrl ?? null;

    await client.users.updateUserMetadata(id, {
      publicMetadata: {
        ...(cu.publicMetadata ?? {}),
        role: parsed.data.role,
      },
    });
  } catch {
    // Non-fatal if Clerk metadata update is skipped
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id,
        full_name: fallbackName,
        avatar_url: avatarUrl,
        role: parsed.data.role,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error || !profile) {
    return NextResponse.json({ error: error?.message ?? "Role update failed" }, { status: 400 });
  }

  return NextResponse.json({ profile: { ...profile, email } });
}
