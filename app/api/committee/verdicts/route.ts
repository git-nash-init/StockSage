import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ verdicts: [] });

  const { data, error } = await supabase
    .from("committee_verdicts")
    .select("id, symbol, name, rating, tally, summary, depth, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return NextResponse.json({ verdicts: [] });
  return NextResponse.json({ verdicts: data });
}
