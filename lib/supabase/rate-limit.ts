import { createClient } from "@/lib/supabase/server";
import { AI_DAILY_LIMIT } from "@/lib/ai-config";

export { AI_DAILY_LIMIT };

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; remaining: 0; resetAt: string };

/**
 * Checks and consumes one AI credit for the current user.
 * Resets the count every 24 hours.
 * Returns { allowed: true, remaining } or { allowed: false, resetAt }.
 * Anonymous users are not checked here (handled client-side).
 */
export async function consumeAiCredit(): Promise<RateLimitResult & { userId: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // Anon — no server-side gate; client shows 3-message soft gate
    return { allowed: true, remaining: 3, userId: null };
  }

  const now = new Date();

  const { data: row } = await supabase
    .from("usage")
    .select("free_messages_used, last_reset_at")
    .eq("user_id", user.id)
    .single();

  if (!row) {
    // First message ever — create row
    await supabase
      .from("usage")
      .insert({ user_id: user.id, free_messages_used: 1, last_reset_at: now.toISOString() });
    return { allowed: true, remaining: AI_DAILY_LIMIT - 1, userId: user.id };
  }

  const hoursSinceReset =
    (now.getTime() - new Date(row.last_reset_at).getTime()) / 3_600_000;

  if (hoursSinceReset >= 24) {
    // New day — reset counter and consume one
    await supabase
      .from("usage")
      .update({ free_messages_used: 1, last_reset_at: now.toISOString() })
      .eq("user_id", user.id);
    return { allowed: true, remaining: AI_DAILY_LIMIT - 1, userId: user.id };
  }

  if (row.free_messages_used >= AI_DAILY_LIMIT) {
    const resetAt = new Date(
      new Date(row.last_reset_at).getTime() + 24 * 3_600_000,
    ).toISOString();
    return { allowed: false, remaining: 0, resetAt, userId: user.id };
  }

  // Consume one credit
  await supabase
    .from("usage")
    .update({ free_messages_used: row.free_messages_used + 1 })
    .eq("user_id", user.id);

  return {
    allowed: true,
    remaining: AI_DAILY_LIMIT - row.free_messages_used - 1,
    userId: user.id,
  };
}
