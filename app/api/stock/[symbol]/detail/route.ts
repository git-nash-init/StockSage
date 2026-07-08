import { NextResponse } from "next/server";
import { buildAnalysis, getQuotes } from "@/lib/yahoo";
import { analysisFromQuote, findQuote, POPULAR_STOCKS } from "@/lib/mock/stocks";
import { getFinancials, getShareholding, getCompounded, getAbout } from "@/lib/data/synthetic";
import { evenStockScore, scorecard, checklist, strengthsWeaknesses } from "@/lib/data/scores";
import { STOCK_META, similarStocks } from "@/lib/data/sectors";
import type { StockAnalysis, StockDetail } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const sym = symbol.toUpperCase();

  // Try live analysis; fall back to a synthetic card so the page always renders.
  let analysis: StockAnalysis | null = await buildAnalysis(sym);
  if (!analysis) {
    const quote = findQuote(sym) ?? POPULAR_STOCKS[0];
    analysis = analysisFromQuote(quote);
  }

  const meta = STOCK_META[sym] ?? { sector: "Diversified", industry: "Diversified" };
  const financials = getFinancials(sym, analysis);
  const shareholding = getShareholding(sym);
  const compounded = getCompounded(sym, analysis);
  const score = evenStockScore(analysis);
  const card = scorecard(analysis);
  const checks = checklist(analysis, compounded);
  const { strengths, weaknesses } = strengthsWeaknesses(analysis, checks);

  // Peers within the same industry — pull from the popular universe.
  const quotes = await getQuotes(POPULAR_STOCKS.map((s) => s.nse_symbol)).catch(() => POPULAR_STOCKS);
  const similar = similarStocks(sym, quotes);

  const detail: StockDetail = {
    analysis,
    sector: meta.sector,
    industry: meta.industry,
    about: getAbout(analysis.name, meta.sector, meta.industry),
    score,
    scorecard: card,
    checklist: checks,
    financials,
    shareholding,
    compounded,
    similar,
    strengths,
    weaknesses,
    synthetic: true,
  };

  return NextResponse.json(detail);
}
