import { NextResponse } from "next/server";
import { reviewPortfolio } from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  const { holdings } = await req.json();
  if (!Array.isArray(holdings) || !holdings.length) {
    return NextResponse.json({ error: "missing holdings" }, { status: 400 });
  }
  const bullets = await reviewPortfolio(holdings);
  return NextResponse.json({ bullets });
}
