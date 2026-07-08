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
  /** Which committee depth tiers include this persona. */
  tier: "snapshot" | "balanced" | "deep";
}

export interface CommitteeVerdictRow {
  id: string;
  symbol: string;
  name: string;
  rating: "BUY" | "HOLD" | "AVOID";
  tally: string;
  summary: string;
  depth: string;
  created_at: string;
}

/* ============================================================
   Phase F — Stock Detail, scoring & sector types
   Synthetic India-specific data is generated deterministically
   in lib/data/*; everything below is illustrative, not real.
   ============================================================ */

/** EvenStocks-style composite score (0–10 each). */
export interface EvenStockScore {
  overall: number;
  valuation: number;
  quality: number;
  fundamental: number;
  growth: number;
  label: "STRONG" | "MODERATE" | "WEAK";
}

/** Algorithmic technical classification badges. */
export interface Scorecard {
  minervini: number; // 0–8
  rsRank: number; // 1–100
  rsiRegime: "Bull" | "Bear" | "Neutral";
  trendAdx: number;
  canSlim: number; // 0–4
  supertrend: "Up" | "Down";
  volumeFlow: "Up" | "Down";
}

/** One row of the 8-point investment checklist. */
export interface ChecklistItem {
  key: string;
  label: string;
  status: "good" | "bad" | "neutral";
  verdict: string;
  detail: string;
}

/** A generic financial statement table (period columns × metric rows). */
export interface FinancialsTable {
  columns: string[];
  rows: { label: string; values: number[]; isPct?: boolean }[];
}

export interface FinancialsBundle {
  quarterly: FinancialsTable;
  profitLoss: FinancialsTable;
  balanceSheet: FinancialsTable;
  cashFlow: FinancialsTable;
  ratios: FinancialsTable;
}

export interface ShareholdingRow {
  period: string;
  promoter: number;
  fii: number;
  dii: number;
  public: number;
}

export interface CompoundedRow {
  metric: string;
  y1: number;
  y3: number;
  y5: number;
  y10: number;
}

/** The full payload behind /stock/[ticker]. */
export interface StockDetail {
  analysis: StockAnalysis;
  sector: string;
  industry: string;
  about: string;
  score: EvenStockScore;
  scorecard: Scorecard;
  checklist: ChecklistItem[];
  financials: FinancialsBundle;
  shareholding: ShareholdingRow[];
  compounded: CompoundedRow[];
  similar: { symbol: string; name: string }[];
  strengths: string[];
  weaknesses: string[];
  synthetic: boolean;
}

export interface IndustryRow {
  industry: string;
  sector: string;
  marketCapCr: number;
  stocks: number;
  pe: number;
  changePct: number;
  salesGrowth: number;
}

export interface SectorRow {
  sector: string;
  changePct: number;
  industries: number;
  stocks: number;
  marketCapCr: number;
  pe: number;
}
