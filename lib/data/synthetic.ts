import "server-only";
import type {
  StockAnalysis,
  FinancialsBundle,
  FinancialsTable,
  ShareholdingRow,
  CompoundedRow,
} from "@/lib/types";

/* ============================================================
   Deterministic synthetic India-specific fundamentals.
   Seeded from the symbol so the same stock always yields the
   same numbers. Scaled off the real quote (market cap, P/E,
   returns) so figures stay internally consistent. Illustrative
   only — wire a real data provider behind these signatures later.
   ============================================================ */

function seedFrom(symbol: string): number {
  return (symbol.toUpperCase().split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7) % 233280) || 1;
}

/** Deterministic 0..1 generator (LCG). */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Parse "₹18,45,904Cr." → 1845904 (crore). */
function croreNum(s: string): number {
  const cleaned = s.replace(/[₹,\s]/g, "");
  const m = cleaned.match(/([\d.]+)/);
  return m ? Number(m[1]) : 50000;
}

const CURRENT_FY = 26; // FY2026

function round(n: number): number {
  return Math.round(n);
}

/** Latest revenue/profit per fiscal year (ascending, oldest → latest). */
function revenueSeries(analysis: StockAnalysis, r: () => number) {
  const mcap = croreNum(analysis.fundamentals.marketCap);
  const pe = analysis.peStock > 0 ? analysis.peStock : 22;
  const netMargin = 0.07 + r() * 0.13; // 7–20%
  const profitLatest = mcap / pe;
  const revLatest = profitLatest / netMargin;
  const growth = 0.07 + r() * 0.15; // 7–22% annual

  const years = 5;
  const cols: string[] = [];
  const revenue: number[] = [];
  const profit: number[] = [];
  for (let i = 0; i < years; i++) {
    const back = years - 1 - i; // oldest first
    cols.push(`FY${CURRENT_FY - back}`);
    const noise = 0.94 + r() * 0.12;
    const rev = (revLatest / Math.pow(1 + growth, back)) * noise;
    revenue.push(round(rev));
    profit.push(round(rev * netMargin * (0.9 + r() * 0.2)));
  }
  return { cols, revenue, profit, netMargin, growth, mcap };
}

export function getFinancials(symbol: string, analysis: StockAnalysis): FinancialsBundle {
  const r = rng(seedFrom(symbol));
  const { cols, revenue, profit, netMargin } = revenueSeries(analysis, r);

  // Derive consistent P&L sub-lines from revenue/profit.
  const opm = revenue.map((rev, i) => +((profit[i] / rev) * 100 * (1.3 + r() * 0.3)).toFixed(1));
  const expenses = revenue.map((rev, i) => round(rev * (1 - opm[i] / 100)));
  const operating = revenue.map((rev, i) => round(rev * (opm[i] / 100)));
  const interest = revenue.map((rev) => round(rev * (0.01 + r() * 0.02)));
  const depreciation = revenue.map((rev) => round(rev * (0.02 + r() * 0.03)));
  const otherIncome = revenue.map((rev) => round(rev * (0.005 + r() * 0.015)));
  const pbt = operating.map((op, i) => op + otherIncome[i] - interest[i] - depreciation[i]);
  const tax = pbt.map((p) => round(p * (0.22 + r() * 0.05)));
  const netProfit = pbt.map((p, i) => p - tax[i]);
  const shares = 50 + r() * 900; // crore shares
  const eps = netProfit.map((np) => +((np / shares)).toFixed(1));

  const profitLoss: FinancialsTable = {
    columns: cols,
    rows: [
      { label: "Revenue", values: revenue },
      { label: "Expenses", values: expenses },
      { label: "Operating Profit", values: operating },
      { label: "OPM %", values: opm, isPct: true },
      { label: "Other Income", values: otherIncome },
      { label: "Interest", values: interest },
      { label: "Depreciation", values: depreciation },
      { label: "Profit before tax", values: pbt },
      { label: "Tax", values: tax },
      { label: "Net Profit", values: netProfit },
      { label: "EPS (₹)", values: eps, isPct: false },
    ],
  };

  // Quarterly — last 8 quarters built off the latest annual run-rate.
  const qLabels = ["Jun", "Sep", "Dec", "Mar"];
  const latestRev = revenue[revenue.length - 1];
  const qCols: string[] = [];
  const qRev: number[] = [];
  const qProfit: number[] = [];
  const qOpm: number[] = [];
  for (let i = 7; i >= 0; i--) {
    const fy = CURRENT_FY - Math.floor(i / 4);
    qCols.push(`${qLabels[3 - (i % 4)]}'${fy}`);
    const base = (latestRev / 4) * Math.pow(1.02, -i) * (0.93 + r() * 0.14);
    qRev.push(round(base));
    const m = netMargin * (0.85 + r() * 0.3);
    qProfit.push(round(base * m));
    qOpm.push(+((m * 100 * 1.4)).toFixed(1));
  }
  const quarterly: FinancialsTable = {
    columns: qCols,
    rows: [
      { label: "Revenue", values: qRev },
      { label: "Net Profit", values: qProfit },
      { label: "OPM %", values: qOpm, isPct: true },
    ],
  };

  // Balance sheet — scaled off latest revenue.
  const equityCap = round(shares);
  const reserves = cols.map((_, i) => round(netProfit[i] * (4 + r() * 6)));
  const borrowings = cols.map((_, i) => round(revenue[i] * (0.1 + r() * 0.3)));
  const otherLiab = cols.map((_, i) => round(revenue[i] * (0.15 + r() * 0.2)));
  const totalLiab = cols.map((_, i) => equityCap + reserves[i] + borrowings[i] + otherLiab[i]);
  const fixedAssets = cols.map((_, i) => round(totalLiab[i] * (0.4 + r() * 0.2)));
  const investments = cols.map((_, i) => round(totalLiab[i] * (0.1 + r() * 0.15)));
  const otherAssets = cols.map((_, i) => totalLiab[i] - fixedAssets[i] - investments[i]);
  const balanceSheet: FinancialsTable = {
    columns: cols,
    rows: [
      { label: "Equity Capital", values: cols.map(() => equityCap) },
      { label: "Reserves", values: reserves },
      { label: "Borrowings", values: borrowings },
      { label: "Other Liabilities", values: otherLiab },
      { label: "Total Liabilities", values: totalLiab },
      { label: "Fixed Assets", values: fixedAssets },
      { label: "Investments", values: investments },
      { label: "Other Assets", values: otherAssets },
      { label: "Total Assets", values: totalLiab },
    ],
  };

  // Cash flow.
  const ocf = cols.map((_, i) => round(netProfit[i] * (1.1 + r() * 0.4)));
  const icf = cols.map((_, i) => -round(fixedAssets[i] * (0.08 + r() * 0.1)));
  const fcf = cols.map((_, i) => -round(borrowings[i] * (0.05 + r() * 0.15)));
  const ncf = cols.map((_, i) => ocf[i] + icf[i] + fcf[i]);
  const cashFlow: FinancialsTable = {
    columns: cols,
    rows: [
      { label: "Operating Cash Flow", values: ocf },
      { label: "Investing Cash Flow", values: icf },
      { label: "Financing Cash Flow", values: fcf },
      { label: "Net Cash Flow", values: ncf },
    ],
  };

  // Ratios.
  const roce = cols.map((_, i) => +(((pbt[i] + interest[i]) / totalLiab[i]) * 100).toFixed(1));
  const roe = cols.map((_, i) => +((netProfit[i] / (equityCap + reserves[i])) * 100).toFixed(1));
  const npm = cols.map((_, i) => +((netProfit[i] / revenue[i]) * 100).toFixed(1));
  const debtorDays = cols.map(() => round(20 + r() * 60));
  const inventoryDays = cols.map(() => round(15 + r() * 70));
  const ratios: FinancialsTable = {
    columns: cols,
    rows: [
      { label: "ROCE %", values: roce, isPct: true },
      { label: "ROE %", values: roe, isPct: true },
      { label: "OPM %", values: opm, isPct: true },
      { label: "NPM %", values: npm, isPct: true },
      { label: "Debtor Days", values: debtorDays },
      { label: "Inventory Days", values: inventoryDays },
    ],
  };

  return { quarterly, profitLoss, balanceSheet, cashFlow, ratios };
}

export function getShareholding(symbol: string): ShareholdingRow[] {
  const r = rng(seedFrom(symbol) + 13);
  let promoter = 40 + r() * 35; // 40–75%
  let fii = 8 + r() * 18;
  let dii = 6 + r() * 14;
  const qLabels = ["Sep'25", "Dec'25", "Mar'26", "Jun'26"];
  return qLabels.map((period) => {
    promoter = +(promoter + (r() - 0.5) * 1.2).toFixed(2);
    fii = +(fii + (r() - 0.5) * 1.5).toFixed(2);
    dii = +(dii + (r() - 0.5) * 1.0).toFixed(2);
    const pub = +(100 - promoter - fii - dii).toFixed(2);
    return { period, promoter, fii, dii, public: pub };
  });
}

export function getCompounded(symbol: string, analysis: StockAnalysis): CompoundedRow[] {
  const r = rng(seedFrom(symbol) + 29);
  const revG = 8 + r() * 16;
  const profitG = revG * (0.8 + r() * 0.6);
  const ret1y = analysis.returns.find((x) => x.label === "1Y")?.pct ?? 10;
  const ret3y = analysis.returns.find((x) => x.label === "3Y")?.pct ?? 12;
  const priceCagr3 = +(ret3y / 3 + r() * 4).toFixed(1);
  const roeBase = 10 + r() * 12;
  const mk = (base: number, spread: number) => ({
    y1: +(base + (r() - 0.5) * spread).toFixed(1),
    y3: +(base + (r() - 0.5) * spread).toFixed(1),
    y5: +(base + (r() - 0.5) * spread).toFixed(1),
    y10: +(base + (r() - 0.5) * spread).toFixed(1),
  });
  return [
    { metric: "Revenue", ...mk(revG, 8) },
    { metric: "Net Profit", ...mk(profitG, 10) },
    { metric: "Stock Price", y1: +ret1y.toFixed(1), y3: priceCagr3, y5: +(priceCagr3 + r() * 5).toFixed(1), y10: +(12 + r() * 8).toFixed(1) },
    { metric: "ROE", ...mk(roeBase, 4) },
  ];
}

/** Short illustrative company blurb. */
export function getAbout(name: string, sector: string, industry: string): string {
  return `${name} operates in the ${industry} space within India's ${sector} sector, serving NSE/BSE-listed exposure to the theme. The figures shown here are illustrative model estimates generated for demonstration, not audited filings.`;
}
