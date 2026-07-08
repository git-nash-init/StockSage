import { NextResponse } from "next/server";
import { getPopular } from "@/lib/yahoo";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";
import { getIndustries } from "@/lib/data/sectors";

export const dynamic = "force-dynamic";

export async function GET() {
  const quotes = await getPopular().catch(() => POPULAR_STOCKS);
  return NextResponse.json({ industries: getIndustries(quotes.length ? quotes : POPULAR_STOCKS) });
}
