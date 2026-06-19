import { NextResponse } from "next/server";
import { getHistory } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const days = Number(new URL(req.url).searchParams.get("days")) || 400;
  const candles = await getHistory(symbol, days);
  return NextResponse.json({ symbol, candles });
}
