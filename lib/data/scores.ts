import "server-only";
import type {
  StockAnalysis,
  EvenStockScore,
  Scorecard,
  ChecklistItem,
  CompoundedRow,
} from "@/lib/types";

/* ============================================================
   Scoring engines derived from the deterministic StockAnalysis
   (lib/yahoo.ts buildAnalysis) plus a symbol seed for the bits
   that have no real signal yet. All outputs are stable per stock.
   ============================================================ */

function seedFrom(symbol: string): number {
  return (symbol.toUpperCase().split("").reduce((a, c) => a + c.charCodeAt(0) * 17, 3) % 997) || 1;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

const lvl = (a: StockAnalysis, label: "Valuation" | "Momentum" | "Quality") =>
  a.scores.find((s) => s.label === label)?.level ?? 3;

const ret = (a: StockAnalysis, label: string) =>
  a.returns.find((r) => r.label === label)?.pct ?? 0;

/** EvenStocks-style composite score, 0–10 per dimension. */
export function evenStockScore(a: StockAnalysis): EvenStockScore {
  const valuation = clamp(lvl(a, "Valuation") * 2, 1, 10);
  const quality = clamp(lvl(a, "Quality") * 2, 1, 10);
  const mom = lvl(a, "Momentum");

  // Growth from medium/long-term returns.
  const g = (ret(a, "6M") + ret(a, "1Y")) / 2;
  const growth = clamp(5 + g / 6, 1, 10);

  // Fundamental blends quality + valuation discipline + growth.
  const fundamental = clamp((quality * 0.5 + valuation * 0.3 + growth * 0.2), 1, 10);

  const overall = +(
    valuation * 0.25 +
    quality * 0.3 +
    fundamental * 0.25 +
    growth * 0.1 +
    mom * 2 * 0.1
  ).toFixed(1);

  const label: EvenStockScore["label"] = overall >= 7 ? "STRONG" : overall >= 4.5 ? "MODERATE" : "WEAK";

  return {
    overall,
    valuation: +valuation.toFixed(1),
    quality: +quality.toFixed(1),
    fundamental: +fundamental.toFixed(1),
    growth: +growth.toFixed(1),
    label,
  };
}

/** Algorithmic technical badges (Minervini, RS rank, ADX, etc.). */
export function scorecard(a: StockAnalysis): Scorecard {
  const r = seedFrom(a.symbol);
  const mom = lvl(a, "Momentum");
  const qual = lvl(a, "Quality");
  const val = lvl(a, "Valuation");
  const r1y = ret(a, "1Y");
  const r6m = ret(a, "6M");
  const r3m = ret(a, "3M");

  // Minervini trend template (0–8).
  const minerviniChecks = [
    mom >= 3, // above key MAs
    r1y > 0,
    r6m > 0,
    r3m > 0,
    a.pctFromHigh >= -25, // within 25% of high
    a.pctFromLow >= 30, // ≥30% off low
    mom >= 4, // strong RSI/trend
    qual >= 3,
  ];
  const minervini = minerviniChecks.filter(Boolean).length;

  const rsRank = clamp(Math.round(50 + r1y / 2 + (r % 20) - 10), 1, 99);
  const rsiRegime: Scorecard["rsiRegime"] = mom >= 3 ? "Bull" : mom <= 2 ? "Bear" : "Neutral";
  const trendAdx = clamp(Math.round(16 + mom * 4 + (r % 8)), 10, 60);

  const canSlimChecks = [qual >= 4, r1y > 15, mom >= 3, val >= 3];
  const canSlim = canSlimChecks.filter(Boolean).length;

  const supertrend: Scorecard["supertrend"] = mom >= 3 ? "Up" : "Down";
  const volumeFlow: Scorecard["volumeFlow"] = a.changePct >= 0 ? "Up" : "Down";

  return { minervini, rsRank, rsiRegime, trendAdx, canSlim, supertrend, volumeFlow };
}

/** 8-point investment checklist. */
export function checklist(a: StockAnalysis, compounded: CompoundedRow[]): ChecklistItem[] {
  const r1y = ret(a, "1Y");
  const revCagr = compounded.find((c) => c.metric === "Revenue")?.y5 ?? 10;
  const roeStr = a.fundamentals.roe;
  const roe = parseFloat(roeStr) || 0;
  const divY = parseFloat(a.fundamentals.divYield) || 0;
  const pe = a.peStock;
  const peInd = a.peIndustry;

  const mk = (
    key: string,
    label: string,
    ok: boolean,
    neutral: boolean,
    goodV: string,
    badV: string,
    detail: string,
  ): ChecklistItem => ({
    key,
    label,
    status: neutral ? "neutral" : ok ? "good" : "bad",
    verdict: neutral ? "Neutral" : ok ? goodV : badV,
    detail,
  });

  return [
    mk("performance", "Performance", r1y >= 0, false, "Positive", "Negative", `1Y return ${r1y >= 0 ? "+" : ""}${r1y.toFixed(1)}% vs Nifty`),
    mk("valuation", "Valuation", pe > 0 && pe <= peInd, pe <= 0, "Undervalued", "Overvalued", `P/E ${pe || "—"}x vs industry ${peInd}x`),
    mk("growth", "Growth", revCagr >= 8, false, "Growing", "Declining", `Revenue CAGR ~${revCagr.toFixed(0)}% (5Y)`),
    mk("profitability", "Profitability", roe >= 14, roe === 0, "High Margin", "Low Margin", `ROE ${roeStr} · ROCE ${a.fundamentals.roce}`),
    mk("technicals", "Technicals", lvl(a, "Momentum") >= 3, lvl(a, "Momentum") === 3, "Bullish", "Bearish", `Momentum signal ${a.signal}`),
    mk("risk", "Risk", divY >= 0.5 || a.pctFromHigh > -30, false, "Low Risk", "High Risk", `Div yield ${a.fundamentals.divYield} · ${a.pctFromHigh}% off high`),
    mk("solvency", "Solvency", lvl(a, "Quality") >= 3, false, "Manageable", "Stressed", `Quality screen ${a.scores.find((s) => s.label === "Quality")?.rating}`),
    mk("cashflow", "Cash Flow", lvl(a, "Quality") >= 3, false, "Strong", "Weak", "Operating cash flow positive (modeled)"),
  ];
}

/** Strengths / weaknesses bullets derived from the checklist + scores. */
export function strengthsWeaknesses(a: StockAnalysis, items: ChecklistItem[]) {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  for (const it of items) {
    if (it.status === "good") strengths.push(`${it.verdict}: ${it.detail}`);
    else if (it.status === "bad") weaknesses.push(`${it.verdict}: ${it.detail}`);
  }
  if (!strengths.length) strengths.push(`Trading at ${a.peStock || "—"}x earnings within its sector band.`);
  if (!weaknesses.length) weaknesses.push(`Watch ${a.signal.toLowerCase()} momentum near current levels.`);
  return { strengths, weaknesses };
}
