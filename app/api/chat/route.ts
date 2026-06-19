import { NextResponse } from "next/server";
import { buildAnalysis, searchSymbols } from "@/lib/yahoo";
import { enrichAnalysis, chatAnswer } from "@/lib/ai/gemini";
import { findQuote } from "@/lib/mock/stocks";
import { consumeAiCredit } from "@/lib/supabase/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Resolve a likely NSE symbol from free text: popular list first, then Yahoo search. */
async function resolveSymbol(query: string): Promise<string | null> {
  const local = findQuote(query);
  if (local) return local.nse_symbol;
  // strip filler words then search Yahoo
  const cleaned = query
    .replace(/\b(quick|take|on|what'?s|moving|is|cheap|right|now|today|stock|share|price|of|the|a|an|about|tell|me)\b/gi, " ")
    .replace(/[?.,!]/g, " ")
    .trim();
  if (!cleaned) return null;
  const hits = await searchSymbols(cleaned);
  return hits[0]?.symbol ?? null;
}

export async function POST(req: Request) {
  const { query } = await req.json();
  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "missing query" }, { status: 400 });
  }

  const credit = await consumeAiCredit();
  if (!credit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: (credit as { resetAt: string }).resetAt },
      { status: 429 },
    );
  }

  const symbol = await resolveSymbol(query);
  if (symbol) {
    const base = await buildAnalysis(symbol);
    if (base) {
      const analysis = await enrichAnalysis(query, base);
      return NextResponse.json({ kind: "analysis", analysis });
    }
  }

  const text = await chatAnswer(query);
  return NextResponse.json({ kind: "text", text });
}
