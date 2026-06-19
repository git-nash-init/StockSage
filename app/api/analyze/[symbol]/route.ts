import { NextResponse } from "next/server";
import { buildAnalysis } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const analysis = await buildAnalysis(symbol);
  if (!analysis) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(analysis);
}
