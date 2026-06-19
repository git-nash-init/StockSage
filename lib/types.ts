export type Signal = "Bullish" | "Constructive" | "Neutral" | "Cautious" | "Bearish";
export type Rating = "Low" | "Fair" | "Rich" | "Weak" | "Strong" | "High" | "Neutral";

/** Raw quote shape mirrored from EvenStocks /api/stocks/popular. */
export interface StockQuote {
  stock_name: string;
  nse_symbol: string;
  current_price: string; // "₹1,309.50"
  high_low: string; // "₹1,612/1,290"
  market_cap: string; // "₹18,45,904Cr."
  stock_pe: string;
  live_close: number;
  live_prev_close: number;
  day_open: number;
  day_high: number;
  day_low: number;
  volume: number;
  live_change: number;
  live_change_pct: number;
  updated_at_unix: number;
  live_date: string;
  stale?: boolean;
  source?: string;
}

export interface TimeframeReturn {
  label: "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "3Y";
  pct: number;
}

export interface Fundamentals {
  marketCap: string;
  peTtm: string;
  industryPe: string;
  pb: string;
  roe: string;
  roce: string;
  divYield: string;
  range52w: string;
}

export interface SourceCite {
  title: string;
  domain: string;
  kind: "Filing" | "Screener" | "News";
  url: string;
}

export interface ScoreMeter {
  label: "Valuation" | "Momentum" | "Quality";
  rating: Rating;
  /** 1-5 filled dots */
  level: number;
}

export interface TechChip {
  label: string;
  tone: "down" | "up" | "neutral" | "warning";
}

/** The full structured analysis card produced by the AI. */
export interface StockAnalysis {
  name: string;
  symbol: string;
  live: boolean;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  sparkline: number[];
  signal: Signal;
  signalNote: string;
  scores: ScoreMeter[];
  techChips: TechChip[];
  low52: number;
  high52: number;
  pctFromLow: number;
  pctFromHigh: number;
  peStock: number;
  peIndustry: number;
  peAboveIndustryPct: number;
  returns: TimeframeReturn[];
  fundamentals: Fundamentals;
  sources: SourceCite[];
  snapshot: string[];
}

export interface IndexQuote {
  name: string;
  value: number;
  change: number;
  changePct: number;
}

export interface Holding {
  symbol: string;
  name: string;
  qty: number;
  avg: number;
  ltp: number;
}

export interface AgentPersona {
  id: string;
  name: string;
  role: string;
  emoji: string;
  stance: "bull" | "bear" | "neutral";
  blurb: string;
}
