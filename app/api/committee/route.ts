import { NextResponse } from "next/server";
import { buildAnalysis } from "@/lib/yahoo";
import { runCommittee } from "@/lib/ai/gemini";
import { AGENTS, findQuote } from "@/lib/mock/stocks";
import { consumeAiCredit } from "@/lib/supabase/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  const credit = await consumeAiCredit();
  if (!credit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: (credit as { resetAt: string }).resetAt },
      { status: 429 },
    );
  }

  const { symbol } = await req.json();
  const resolved = findQuote(symbol ?? "")?.nse_symbol ?? symbol;
  if (!resolved) return NextResponse.json({ error: "missing symbol" }, { status: 400 });

  const base = await buildAnalysis(resolved);
  if (!base) return NextResponse.json({ error: "not found" }, { status: 404 });

  const committee = await runCommittee(base, AGENTS);
  return NextResponse.json({ name: base.name, symbol: base.symbol, committee });
}
