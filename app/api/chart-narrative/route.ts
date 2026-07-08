import { NextResponse } from "next/server";
import { chartNarrative } from "@/lib/ai/gemini";
import { consumeAiCredit } from "@/lib/supabase/rate-limit";
import type { ChartNarrativeInput } from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  const body = (await req.json()) as ChartNarrativeInput;
  if (!body?.symbol || !body?.name) {
    return NextResponse.json({ error: "symbol and name required" }, { status: 400 });
  }

  const credit = await consumeAiCredit();
  if (!credit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", resetAt: (credit as { resetAt: string }).resetAt },
      { status: 429 },
    );
  }

  const text = await chartNarrative(body);
  return NextResponse.json({ text });
}
