import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export interface CreateNotificationInput {
  supabase: SupabaseClient<Database>;
  userId: string;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "billing" | "ticket";
  link?: string | null;
}

export async function createNotification({
  supabase,
  userId,
  title,
  message,
  type = "info",
  link = null,
}: CreateNotificationInput) {
  try {
    await supabase.from("notifications").insert({
      user_id: userId,
      title,
      message,
      type,
      link,
      is_read: false,
    });
  } catch {
    // Non-blocking notification insert (e.g. if migration 004 hasn't run yet)
  }
}
