import { NextResponse } from "next/server";
import { getQuotes } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const [quote] = await getQuotes([symbol]);
  if (!quote) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(quote);
}
