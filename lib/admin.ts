import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";

export async function getAdminContext(): Promise<{
  isAdmin: boolean;
  userId: string | null;
}> {
  const { userId } = await auth();
  if (!userId) return { isAdmin: false, userId: null };

  const user = await currentUser();
  const metadataRole = (user?.publicMetadata as { role?: string } | undefined)?.role;
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (metadataRole === "admin" || (email && adminEmails.includes(email))) {
    return { isAdmin: true, userId };
  }

  const supabase = await createClient();
  if (supabase) {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (data?.role === "admin") {
      return { isAdmin: true, userId };
    }
  }

  return { isAdmin: false, userId };
}
