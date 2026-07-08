import "server-only";
import YahooFinance from "yahoo-finance2";
import type { StockQuote, StockAnalysis, Signal } from "@/lib/types";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

/** Rough sector P/E medians for the "vs industry" bar (Yahoo has no industry P/E). */
const SECTOR_PE: Record<string, number> = {
  RELIANCE: 15, ONGC: 8, BPCL: 9, IOC: 8, OIL: 10,
  TCS: 26, INFY: 24, WIPRO: 22, HCLTECH: 23, TECHM: 22,
  HDFCBANK: 18, ICICIBANK: 18, SBIN: 11, AXISBANK: 14, KOTAKBANK: 22, BAJFINANCE: 28,
  ITC: 24, HINDUNILVR: 50, ASIANPAINT: 55, TITAN: 60, MARUTI: 26,
  BHARTIARTL: 30, SUNPHARMA: 32, NTPC: 14, POWERGRID: 14, LT: 28,
  TATAMOTORS: 12, TATASTEEL: 14, ADANIENT: 60,
};

export function toYahoo(symbol: string): string {
  const s = symbol.trim().toUpperCase();
  return s.includes(".") ? s : `${s}.NS`;
}
export function fromYahoo(symbol: string): string {
  return symbol.replace(/\.(NS|BO)$/i, "");
}

function fmtCrore(marketCap?: number): string {
  if (!marketCap) return "—";
  return `₹${Math.round(marketCap / 1e7).toLocaleString("en-IN")}Cr.`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapQuote(q: any, fallbackName?: string): StockQuote {
  const sym = fromYahoo(q.symbol);
  const close = q.regularMarketPrice ?? 0;
  const high52 = q.fiftyTwoWeekHigh ?? close;
  const low52 = q.fiftyTwoWeekLow ?? close;
  return {
    stock_name: q.longName || q.shortName || fallbackName || sym,
    nse_symbol: sym,
    current_price: `₹${close.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    high_low: `₹${Math.round(high52).toLocaleString("en-IN")}/${Math.round(low52).toLocaleString("en-IN")}`,
    market_cap: fmtCrore(q.marketCap),
    stock_pe: q.trailingPE ? Number(q.trailingPE).toFixed(1) : "—",
    live_close: close,
    live_prev_close: q.regularMarketPreviousClose ?? close,
    day_open: q.regularMarketOpen ?? close,
    day_high: q.regularMarketDayHigh ?? close,
    day_low: q.regularMarketDayLow ?? close,
    volume: q.regularMarketVolume ?? 0,
    live_change: +(q.regularMarketChange ?? 0).toFixed(2),
    live_change_pct: +(q.regularMarketChangePercent ?? 0).toFixed(2),
    updated_at_unix: q.regularMarketTime ? Math.floor(new Date(q.regularMarketTime).getTime() / 1000) : Date.now() / 1000,
    live_date: new Date().toISOString().slice(0, 10),
    stale: q.marketState !== "REGULAR",
    source: "yahoo",
  };
}

export async function getQuotes(symbols: string[]): Promise<StockQuote[]> {
  const ySyms = symbols.map(toYahoo);
  try {
    const res: any = await yf.quote(ySyms);
    const arr: any[] = Array.isArray(res) ? res : [res];
    const bySym = new Map(arr.map((q) => [fromYahoo(q.symbol), q]));
    return symbols.map((s) => {
      const q = bySym.get(s.toUpperCase());
      const fb = POPULAR_STOCKS.find((p) => p.nse_symbol === s.toUpperCase());
      return q ? mapQuote(q, fb?.stock_name) : (fb as StockQuote);
    }).filter(Boolean);
  } catch {
    // Network/region failure — fall back to mock so the UI still renders.
    return symbols
      .map((s) => POPULAR_STOCKS.find((p) => p.nse_symbol === s.toUpperCase()))
      .filter(Boolean) as StockQuote[];
  }
}

export async function getPopular(): Promise<StockQuote[]> {
  return getQuotes(POPULAR_STOCKS.map((s) => s.nse_symbol));
}

/* ---------- technicals ---------- */
function sma(values: number[], period: number, atIndex = values.length - 1): number | null {
  if (atIndex + 1 < period) return null;
  let sum = 0;
  for (let i = atIndex - period + 1; i <= atIndex; i++) sum += values[i];
  return sum / period;
}

function rsi(values: number[], period = 14): number | null {
  if (values.length <= period) return null;
  let gain = 0, loss = 0;
  for (let i = values.length - period; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  const avgGain = gain / period, avgLoss = loss / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function returnPct(closes: number[], daysAgo: number): number | null {
  const idx = closes.length - 1 - daysAgo;
  if (idx < 0) return null;
  const past = closes[idx], now = closes[closes.length - 1];
  if (!past) return null;
  return +(((now - past) / past) * 100).toFixed(1);
}

export interface ChartCandle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function getHistory(symbol: string, days = 800): Promise<ChartCandle[]> {
  const period1 = new Date();
  period1.setDate(period1.getDate() - days);
  try {
    const res: any = await yf.chart(toYahoo(symbol), { period1, interval: "1d", return: "array" });
    return (res.quotes as any[])
      .filter((q) => q.close != null)
      .map((q) => ({
        time: new Date(q.date).toISOString().slice(0, 10),
        open: q.open ?? q.close,
        high: q.high ?? q.close,
        low: q.low ?? q.close,
        close: q.close,
        volume: q.volume ?? 0,
      }));
  } catch {
    return [];
  }
}

export async function getFundamentals(symbol: string) {
  try {
    const res: any = await yf.quoteSummary(toYahoo(symbol), {
      modules: ["summaryDetail", "defaultKeyStatistics", "financialData", "price"],
    });
    return res;
  } catch {
    return null;
  }
}

function signalFromScores(valLevel: number, momLevel: number, qualLevel: number): { signal: Signal; note: string } {
  const avg = (valLevel + momLevel + qualLevel) / 3;
  if (avg >= 4) return { signal: "Bullish", note: "cheap, with momentum and quality" };
  if (avg >= 3.2) return { signal: "Constructive", note: "favourable risk/reward" };
  if (avg >= 2.4) return { signal: "Neutral", note: "balanced setup" };
  if (momLevel <= 2 && valLevel <= 2) return { signal: "Cautious", note: "rich valuation, soft momentum" };
  return { signal: "Bearish", note: "weak momentum and quality" };
}

/** Build the full structured analysis card from real Yahoo data + computed technicals. */
export async function buildAnalysis(symbol: string): Promise<StockAnalysis | null> {
  const [quotes, history, fund] = await Promise.all([
    getQuotes([symbol]),
    getHistory(symbol),
    getFundamentals(symbol),
  ]);
  const q = quotes[0];
  if (!q || !q.live_close) return null;

  const closes = history.map((c) => c.close);
  const vols = history.map((c) => c.volume);
  const price = q.live_close;
  const sma50 = sma(closes, 50);
  const sma200 = sma(closes, 200);
  const rsiVal = rsi(closes) ?? 50;
  const avgVol = vols.length ? vols.slice(-20).reduce((s, v) => s + v, 0) / Math.min(20, vols.length) : q.volume;
  const volX = avgVol ? q.volume / avgVol : 1;

  const high52 = Math.max(...closes, q.live_close, q.day_high);
  const low52 = Math.min(...(closes.length ? closes : [price]), q.day_low || price);

  const pe = Number(q.stock_pe) || 0;
  const industryPe = SECTOR_PE[q.nse_symbol] ?? 20;

  // scores 1..5
  const valLevel = pe <= 0 ? 3 : pe < industryPe * 0.8 ? 5 : pe < industryPe ? 4 : pe < industryPe * 1.3 ? 2 : 1;
  const aboveSma200 = sma200 ? price > sma200 : true;
  const goldenish = sma50 && sma200 ? sma50 > sma200 : true;
  const momLevel = (aboveSma200 ? 2 : 0) + (goldenish ? 1 : 0) + (rsiVal > 55 ? 2 : rsiVal > 45 ? 1 : 0);
  const f = fund?.financialData;
  const roe = f?.returnOnEquity != null ? f.returnOnEquity * 100 : null;
  const qualLevel = roe == null ? 3 : roe > 20 ? 5 : roe > 14 ? 4 : roe > 9 ? 3 : 2;

  const { signal, note } = signalFromScores(valLevel, Math.min(5, momLevel || 1), qualLevel);
  const rate = (lvl: number, hi: string, mid: string, lo: string) => (lvl >= 4 ? hi : lvl >= 3 ? mid : lo);

  const pb = fund?.defaultKeyStatistics?.priceToBook;
  const roce = f?.returnOnAssets != null ? f.returnOnAssets * 100 : null;
  const divY = fund?.summaryDetail?.dividendYield != null ? fund.summaryDetail.dividendYield * 100 : null;
  const up = q.live_change_pct >= 0;

  return {
    name: q.stock_name,
    symbol: q.nse_symbol,
    live: !q.stale,
    price,
    prevClose: q.live_prev_close,
    change: q.live_change,
    changePct: q.live_change_pct,
    sparkline: closes.slice(-30),
    signal,
    signalNote: note,
    scores: [
      { label: "Valuation", rating: rate(valLevel, "Cheap", "Fair", "Rich") as never, level: valLevel },
      { label: "Momentum", rating: rate(Math.min(5, momLevel || 1), "Strong", "Neutral", "Weak") as never, level: Math.min(5, momLevel || 1) },
      { label: "Quality", rating: rate(qualLevel, "High", "Fair", "Low") as never, level: qualLevel },
    ],
    techChips: [
      { label: aboveSma200 ? "Above 200-DMA" : "Below 200-DMA", tone: aboveSma200 ? "up" : "down" },
      { label: goldenish ? "50-DMA above 200" : "50-DMA below 200", tone: goldenish ? "up" : "down" },
      { label: `RSI ${Math.round(rsiVal)} · ${rsiVal > 70 ? "Overbought" : rsiVal < 30 ? "Oversold" : "Neutral"}`, tone: "neutral" },
      { label: `Volume ${volX.toFixed(1)}× avg`, tone: volX > 1.5 ? "warning" : "neutral" },
    ],
    low52,
    high52,
    pctFromLow: Math.round(((price - low52) / low52) * 100),
    pctFromHigh: Math.round(((price - high52) / high52) * 100),
    peStock: +pe.toFixed(1),
    peIndustry: industryPe,
    peAboveIndustryPct: industryPe ? Math.round(((pe - industryPe) / industryPe) * 100) : 0,
    returns: [
      { label: "1D", pct: q.live_change_pct },
      { label: "1W", pct: returnPct(closes, 5) ?? 0 },
      { label: "1M", pct: returnPct(closes, 22) ?? 0 },
      { label: "3M", pct: returnPct(closes, 66) ?? 0 },
      { label: "6M", pct: returnPct(closes, 132) ?? 0 },
      { label: "1Y", pct: returnPct(closes, 252) ?? 0 },
      { label: "3Y", pct: returnPct(closes, 750) ?? 0 },
    ],
    fundamentals: {
      marketCap: q.market_cap,
      peTtm: `${pe ? pe.toFixed(1) : "—"}x (ind ${industryPe}x)`,
      industryPe: `${industryPe}x`,
      pb: pb ? `${pb.toFixed(2)}x` : "—",
      roe: roe != null ? `${roe.toFixed(1)}%` : "—",
      roce: roce != null ? `${roce.toFixed(1)}%` : "—",
      divYield: divY != null ? `${divY.toFixed(1)}%` : "0%",
      range52w: `₹${Math.round(low52).toLocaleString("en-IN")} – ₹${Math.round(high52).toLocaleString("en-IN")}`,
    },
    sources: [
      { title: `${q.stock_name} — live quote & key stats`, domain: "finance.yahoo.com", kind: "Screener", url: `https://finance.yahoo.com/quote/${toYahoo(q.nse_symbol)}` },
      { title: `${q.stock_name} — filings & announcements`, domain: "bseindia.com", kind: "Filing", url: "https://www.bseindia.com" },
      { title: `${q.stock_name} in the news`, domain: "google.com", kind: "News", url: `https://news.google.com/search?q=${encodeURIComponent(q.stock_name)}%20stock` },
    ],
    snapshot: [
      `${q.stock_name} (${q.nse_symbol}) trades at ${q.current_price}, ${up ? "up" : "down"} ${Math.abs(q.live_change_pct)}% — ${q.market_cap} market cap.`,
      `Valued at ${pe ? pe.toFixed(1) : "n/a"}x earnings vs a ~${industryPe}x sector median; ${aboveSma200 ? "above" : "below"} its 200-DMA with RSI ${Math.round(rsiVal)}.`,
      `52-week band ₹${Math.round(low52).toLocaleString("en-IN")}–₹${Math.round(high52).toLocaleString("en-IN")}; currently ${Math.round(((price - low52) / low52) * 100)}% off the low.`,
    ],
  };
}

export async function searchSymbols(query: string) {
  try {
    const res: any = await yf.search(query);
    return (res.quotes as any[])
      .filter(
        (q) =>
          q.symbol &&
          (q.exchange === "NSI" || q.symbol.endsWith(".NS") || q.symbol.endsWith(".BO")) &&
          (!q.quoteType || q.quoteType === "EQUITY"),
      )
      .slice(0, 8)
      .map((q) => ({ symbol: fromYahoo(q.symbol), name: q.longname || q.shortname || q.symbol, exchange: q.exchange }));
  } catch {
    return [];
  }
}
