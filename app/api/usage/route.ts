import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AI_DAILY_LIMIT } from "@/lib/ai-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ authenticated: false });

  const { data: row } = await supabase
    .from("usage")
    .select("free_messages_used, last_reset_at")
    .eq("user_id", user.id)
    .single();

  if (!row) return NextResponse.json({ authenticated: true, used: 0, limit: AI_DAILY_LIMIT, remaining: AI_DAILY_LIMIT });

  const hoursSinceReset =
    (Date.now() - new Date(row.last_reset_at).getTime()) / 3_600_000;

  const used = hoursSinceReset >= 24 ? 0 : row.free_messages_used;
  return NextResponse.json({
    authenticated: true,
    used,
    limit: AI_DAILY_LIMIT,
    remaining: Math.max(0, AI_DAILY_LIMIT - used),
  });
}
