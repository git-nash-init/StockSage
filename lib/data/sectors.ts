import "server-only";
import type { StockQuote, SectorRow, IndustryRow } from "@/lib/types";

/* ============================================================
   Sector / industry classification + aggregation.
   Maps the popular-stock universe to NSE-style sectors and
   industries, then rolls up weighted P/E, market cap, % change
   and stock counts. Sales-growth is a seeded illustrative figure.
   ============================================================ */

export const STOCK_META: Record<string, { sector: string; industry: string }> = {
  RELIANCE:   { sector: "Energy",                  industry: "Refineries & Marketing" },
  ONGC:       { sector: "Energy",                  industry: "Oil Exploration" },
  BPCL:       { sector: "Energy",                  industry: "Refineries & Marketing" },
  IOC:        { sector: "Energy",                  industry: "Refineries & Marketing" },
  NTPC:       { sector: "Utilities",               industry: "Power Generation" },
  POWERGRID:  { sector: "Utilities",               industry: "Power Transmission" },
  TCS:        { sector: "Information Technology",   industry: "IT Services & Consulting" },
  INFY:       { sector: "Information Technology",   industry: "IT Services & Consulting" },
  HCLTECH:    { sector: "Information Technology",   industry: "IT Services & Consulting" },
  WIPRO:      { sector: "Information Technology",   industry: "IT Services & Consulting" },
  TECHM:      { sector: "Information Technology",   industry: "IT Services & Consulting" },
  HDFCBANK:   { sector: "Financial Services",      industry: "Private Banks" },
  ICICIBANK:  { sector: "Financial Services",      industry: "Private Banks" },
  AXISBANK:   { sector: "Financial Services",      industry: "Private Banks" },
  KOTAKBANK:  { sector: "Financial Services",      industry: "Private Banks" },
  SBIN:       { sector: "Financial Services",      industry: "Public Banks" },
  BAJFINANCE: { sector: "Financial Services",      industry: "NBFC" },
  ITC:        { sector: "FMCG",                    industry: "Cigarettes & Tobacco" },
  HINDUNILVR: { sector: "FMCG",                    industry: "Household & Personal Products" },
  ASIANPAINT: { sector: "Consumer Discretionary",  industry: "Paints" },
  TITAN:      { sector: "Consumer Discretionary",  industry: "Gems & Jewellery" },
  MARUTI:     { sector: "Consumer Discretionary",  industry: "Automobiles" },
  TATAMOTORS: { sector: "Consumer Discretionary",  industry: "Automobiles" },
  BHARTIARTL: { sector: "Telecommunication",       industry: "Telecom Services" },
  SUNPHARMA:  { sector: "Healthcare",              industry: "Pharmaceuticals" },
  LT:         { sector: "Industrials",             industry: "Construction & Engineering" },
  TATASTEEL:  { sector: "Commodities",             industry: "Iron & Steel" },
  ADANIENT:   { sector: "Diversified",             industry: "Trading & Diversified" },
};

function metaFor(symbol: string) {
  return STOCK_META[symbol.toUpperCase()] ?? { sector: "Diversified", industry: "Diversified" };
}

/** Parse "₹18,45,904Cr." → 1845904. */
function croreNum(s: string): number {
  const cleaned = (s || "").replace(/[₹,\s]/g, "");
  const m = cleaned.match(/([\d.]+)/);
  return m ? Number(m[1]) : 0;
}

function seededGrowth(key: string): number {
  const seed = key.split("").reduce((a, c) => a + c.charCodeAt(0) * 13, 5);
  return +(2 + (seed % 220) / 10).toFixed(1); // 2–24%
}

/** Weighted aggregate (by market cap) of a set of quotes. */
function aggregate(quotes: StockQuote[]) {
  let mcap = 0;
  let weightedPe = 0;
  let weightedChange = 0;
  for (const q of quotes) {
    const cap = croreNum(q.market_cap);
    const pe = Number(q.stock_pe) || 0;
    mcap += cap;
    if (pe > 0) weightedPe += pe * cap;
    weightedChange += q.live_change_pct * cap;
  }
  return {
    marketCapCr: Math.round(mcap),
    pe: mcap ? +(weightedPe / mcap).toFixed(1) : 0,
    changePct: mcap ? +(weightedChange / mcap).toFixed(2) : 0,
  };
}

export function getIndustries(quotes: StockQuote[]): IndustryRow[] {
  const byIndustry = new Map<string, StockQuote[]>();
  for (const q of quotes) {
    const { industry } = metaFor(q.nse_symbol);
    if (!byIndustry.has(industry)) byIndustry.set(industry, []);
    byIndustry.get(industry)!.push(q);
  }
  const rows: IndustryRow[] = [];
  for (const [industry, group] of byIndustry) {
    const agg = aggregate(group);
    rows.push({
      industry,
      sector: metaFor(group[0].nse_symbol).sector,
      marketCapCr: agg.marketCapCr,
      stocks: group.length,
      pe: agg.pe,
      changePct: agg.changePct,
      salesGrowth: seededGrowth(industry),
    });
  }
  return rows.sort((a, b) => b.marketCapCr - a.marketCapCr);
}

export function getSectors(quotes: StockQuote[]): SectorRow[] {
  const bySector = new Map<string, StockQuote[]>();
  const industriesBySector = new Map<string, Set<string>>();
  for (const q of quotes) {
    const { sector, industry } = metaFor(q.nse_symbol);
    if (!bySector.has(sector)) bySector.set(sector, []);
    bySector.get(sector)!.push(q);
    if (!industriesBySector.has(sector)) industriesBySector.set(sector, new Set());
    industriesBySector.get(sector)!.add(industry);
  }
  const rows: SectorRow[] = [];
  for (const [sector, group] of bySector) {
    const agg = aggregate(group);
    rows.push({
      sector,
      changePct: agg.changePct,
      industries: industriesBySector.get(sector)!.size,
      stocks: group.length,
      marketCapCr: agg.marketCapCr,
      pe: agg.pe,
    });
  }
  return rows.sort((a, b) => b.marketCapCr - a.marketCapCr);
}

/** Up to 5 peers sharing the same industry. */
export function similarStocks(symbol: string, quotes: StockQuote[]): { symbol: string; name: string }[] {
  const { industry } = metaFor(symbol);
  return quotes
    .filter((q) => q.nse_symbol.toUpperCase() !== symbol.toUpperCase() && metaFor(q.nse_symbol).industry === industry)
    .slice(0, 5)
    .map((q) => ({ symbol: q.nse_symbol, name: q.stock_name }));
}
