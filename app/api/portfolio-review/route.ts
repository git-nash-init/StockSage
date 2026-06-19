import { NextResponse } from "next/server";
import { reviewPortfolio } from "@/lib/ai/gemini";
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

  const { holdings } = await req.json();
  if (!Array.isArray(holdings) || !holdings.length) {
    return NextResponse.json({ error: "missing holdings" }, { status: 400 });
  }
  const bullets = await reviewPortfolio(holdings);
  return NextResponse.json({ bullets });
}
