import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getOrCreatePortfolio(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const { data: existing } = await supabase
    .from("portfolios")
    .select("id, name")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("portfolios")
    .insert({ user_id: userId, name: "My Portfolio" })
    .select("id, name")
    .single();
  if (error) throw error;
  return created;
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ authenticated: false, holdings: [] });

  const portfolio = await getOrCreatePortfolio(supabase, user.id);
  const { data: holdings, error } = await supabase
    .from("holdings")
    .select("id, symbol, qty, avg_price, added_at")
    .eq("portfolio_id", portfolio.id)
    .order("added_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ authenticated: true, portfolioId: portfolio.id, holdings });
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "not authenticated" }, { status: 401 });

  const { symbol, qty, avgPrice } = await req.json();
  if (!symbol || !qty || !avgPrice) {
    return NextResponse.json({ error: "symbol, qty, avgPrice required" }, { status: 400 });
  }

  const portfolio = await getOrCreatePortfolio(supabase, user.id);
  const { data, error } = await supabase
    .from("holdings")
    .insert({
      portfolio_id: portfolio.id,
      user_id: user.id,
      symbol: String(symbol).toUpperCase(),
      qty: Number(qty),
      avg_price: Number(avgPrice),
    })
    .select("id, symbol, qty, avg_price, added_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ holding: data });
}

export async function PATCH(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "not authenticated" }, { status: 401 });

  const { id, qty, avgPrice } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const patch: Record<string, number> = {};
  if (qty != null) patch.qty = Number(qty);
  if (avgPrice != null) patch.avg_price = Number(avgPrice);

  const { error } = await supabase
    .from("holdings")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "not authenticated" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const { error } = await supabase
    .from("holdings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
