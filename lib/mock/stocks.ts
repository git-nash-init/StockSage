import type {
  StockQuote,
  StockAnalysis,
  IndexQuote,
  AgentPersona,
  Holding,
} from "@/lib/types";

/** Popular stocks — real shape captured from EvenStocks /api/stocks/popular. */
export const POPULAR_STOCKS: StockQuote[] = [
  q("Reliance Industries", "RELIANCE", 1309.5, 1328.1, "₹18,45,904Cr.", "22.8", 1612, 1290, 24887034),
  q("TCS", "TCS", 2125.0, 2203.3, "₹8,06,761Cr.", "15.4", 3600, 2221, 13286502),
  q("HDFC Bank", "HDFCBANK", 779.8, 799.0, "₹11,53,998Cr.", "15.2", 1020, 727, 33798761),
  q("Infosys", "INFY", 1051.4, 1127.5, "₹4,44,598Cr.", "14.8", 1728, 1093, 45665442),
  q("ICICI Bank", "ICICIBANK", 1346.5, 1342.3, "₹8,89,296Cr.", "16.4", 1500, 1188, 9057322),
  q("Bharti Airtel", "BHARTIARTL", 1910.8, 1874.8, "₹10,71,471Cr.", "35.0", 2175, 1747, 15918432),
  q("SBI", "SBIN", 1035.1, 1042.7, "₹8,99,708Cr.", "11.1", 1235, 779, 9099878),
  q("ITC", "ITC", 292.5, 291.15, "₹3,85,845Cr.", "18.7", 444, 287, 13874008),
  q("Larsen & Toubro", "LT", 4209.4, 4190.0, "₹5,30,553Cr.", "30.9", 4440, 3288, 1397746),
  q("Kotak Mah. Bank", "KOTAKBANK", 399.25, 402.95, "₹3,73,742Cr.", "19.6", 453, 345, 17504009),
  q("Hind. Unilever", "HINDUNILVR", 2194.6, 2218.5, "₹5,32,182Cr.", "48.7", 2660, 2022, 1508994),
  q("Axis Bank", "AXISBANK", 1357.9, 1360.1, "₹3,92,146Cr.", "14.9", 1418, 1041, 4640277),
  q("Bajaj Finance", "BAJFINANCE", 961.8, 958.85, "₹5,62,921Cr.", "29.3", 1102, 788, 12941776),
  q("Maruti Suzuki", "MARUTI", 13395.0, 13484.0, "₹4,14,153Cr.", "28.2", 17372, 12016, 719756),
  q("Sun Pharma", "SUNPHARMA", 1838.3, 1824.8, "₹4,42,916Cr.", "36.5", 1886, 1547, 2126703),
  q("Tata Motors", "TATAMOTORS", 359.5, 364.65, "₹1,42,507Cr.", "31.3", 509, 306, 11928855),
  q("Tata Steel", "TATASTEEL", 198.96, 200.52, "₹2,64,688Cr.", "27.0", 219, 149, 31571461),
  q("Asian Paints", "ASIANPAINT", 2732.9, 2755.0, "₹2,40,276Cr.", "58.9", 2986, 2115, 838991),
  q("HCL Technologies", "HCLTECH", 1131.7, 1161.8, "₹3,00,253Cr.", "17.3", 1780, 1106, 10014063),
  q("NTPC", "NTPC", 365.8, 361.95, "₹3,80,885Cr.", "15.8", 414, 316, 17465450),
  q("Titan Company", "TITAN", 4419.9, 4387.9, "₹3,60,045Cr.", "69.9", 4605, 3301, 941346),
  q("Adani Enterp.", "ADANIENT", 3038.4, 3013.4, "₹3,12,912Cr.", "98.6", 2613, 1753, 1200000),
];

function q(
  name: string,
  symbol: string,
  close: number,
  prev: number,
  mcap: string,
  pe: string,
  high52: number,
  low52: number,
  volume: number,
): StockQuote {
  const change = +(close - prev).toFixed(2);
  const pct = +((change / prev) * 100).toFixed(2);
  return {
    stock_name: name,
    nse_symbol: symbol,
    current_price: `₹${close.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    high_low: `₹${high52.toLocaleString("en-IN")}/${low52.toLocaleString("en-IN")}`,
    market_cap: mcap,
    stock_pe: pe,
    live_close: close,
    live_prev_close: prev,
    day_open: prev,
    day_high: Math.max(close, prev),
    day_low: Math.min(close, prev),
    volume,
    live_change: change,
    live_change_pct: pct,
    updated_at_unix: 1781869885,
    live_date: "2026-06-19",
    stale: true,
    source: "yahoo",
  };
}

export const INDICES: IndexQuote[] = [
  { name: "NIFTY 50", value: 24968.4, change: -112.3, changePct: -0.45 },
  { name: "SENSEX", value: 81763.1, change: -389.7, changePct: -0.47 },
  { name: "NIFTY BANK", value: 55241.2, change: 84.5, changePct: 0.15 },
  { name: "NIFTY IT", value: 32140.9, change: -742.1, changePct: -2.26 },
];

export const AGENTS: AgentPersona[] = [
  // Snapshot tier (fastest — 2 analysts)
  { id: "value", name: "Aarav", role: "Value Investor", emoji: "📜", stance: "bear", tier: "snapshot", blurb: "Hunts for margin of safety; wary of rich multiples and thin earnings cover." },
  { id: "momentum", name: "Vihaan", role: "Momentum Trader", emoji: "🚀", stance: "neutral", tier: "snapshot", blurb: "Trades trend and relative strength; respects the 200-DMA above all." },
  // Balanced tier (+3 — recommended, 5 total)
  { id: "quant", name: "Riya", role: "Quant Analyst", emoji: "🧮", stance: "neutral", tier: "balanced", blurb: "Scores factors — value, quality, low-vol — and ranks the cross-section." },
  { id: "risk", name: "Kabir", role: "Risk Manager", emoji: "🛡️", stance: "bear", tier: "balanced", blurb: "Sizes the downside first: drawdown, leverage, and liquidity tail risk." },
  { id: "macro", name: "Ananya", role: "Macro Strategist", emoji: "🌏", stance: "bull", tier: "balanced", blurb: "Connects rates, rupee and sector rotation to the single-stock thesis." },
  // Deep tier (+7 — full committee, 12 total)
  { id: "technical", name: "Rohan", role: "Technical Analyst", emoji: "📈", stance: "neutral", tier: "deep", blurb: "Reads price action, RSI/MACD and chart patterns for the near-term setup." },
  { id: "fundamental", name: "Diya", role: "Fundamental Analyst", emoji: "📊", stance: "neutral", tier: "deep", blurb: "Digs into revenue quality, margins, and balance-sheet strength." },
  { id: "esg", name: "Ishaan", role: "ESG Analyst", emoji: "🌱", stance: "neutral", tier: "deep", blurb: "Weighs governance, disclosure quality, and sustainability tailwinds/risks." },
  { id: "contrarian", name: "Meera", role: "Contrarian", emoji: "🎭", stance: "bear", tier: "deep", blurb: "Argues the case the crowd is missing — fades consensus when it's too one-sided." },
  { id: "growth", name: "Arjun", role: "Growth Investor", emoji: "🌳", stance: "bull", tier: "deep", blurb: "Backs durable revenue compounding over near-term multiple concerns." },
  { id: "income", name: "Priya", role: "Income Investor", emoji: "🏦", stance: "neutral", tier: "deep", blurb: "Focused on dividend cover, payout consistency, and capital return." },
  { id: "sector", name: "Karan", role: "Sector Specialist", emoji: "🏭", stance: "neutral", tier: "deep", blurb: "Benchmarks the stock against its industry peer set and cycle position." },
];

export const SAMPLE_HOLDINGS: Holding[] = [
  { symbol: "RELIANCE", name: "Reliance Industries", qty: 25, avg: 1180.0, ltp: 1309.5 },
  { symbol: "TCS", name: "TCS", qty: 12, avg: 2480.0, ltp: 2125.0 },
  { symbol: "HDFCBANK", name: "HDFC Bank", qty: 60, avg: 720.0, ltp: 779.8 },
  { symbol: "INFY", name: "Infosys", qty: 40, avg: 1320.0, ltp: 1051.4 },
  { symbol: "ITC", name: "ITC", qty: 150, avg: 410.0, ltp: 292.5 },
];

export const PROMPT_SUGGESTIONS = [
  { icon: "⚡", text: "Quick take on Tata Motors", q: "Quick take on Tata Motors" },
  { icon: "⚡", text: "What's moving Adani Enterprises?", q: "What's moving Adani Enterprises today?" },
  { icon: "📊", text: "Compare HDFC Bank vs ICICI Bank", q: "Compare HDFC Bank vs ICICI Bank on fundamentals" },
  { icon: "🔎", text: "Is Infosys cheap right now?", q: "Is Infosys cheap right now on valuation?" },
];

/** Curated prompt library — grouped by theme for /prompts. */
export interface PromptGroup {
  id: string;
  title: string;
  blurb: string;
  prompts: string[];
}

export const PROMPT_LIBRARY: PromptGroup[] = [
  {
    id: "movers",
    title: "Today's Movers",
    blurb: "Why a stock or index is moving right now.",
    prompts: [
      "Why is HDFC Bank moving today?",
      "What's driving Reliance Industries today?",
      "Why is Adani Enterprises volatile this week?",
      "What's behind the Nifty 50 move today?",
      "Why is Tata Motors up/down today?",
    ],
  },
  {
    id: "earnings",
    title: "Earnings",
    blurb: "Quarterly verdicts, concall takeaways, peer reads.",
    prompts: [
      "TCS — last quarter's verdict",
      "Infosys earnings: beat or miss?",
      "Key takeaways from the latest Reliance concall",
      "How did HDFC Bank's margins trend last quarter?",
      "Maruti Suzuki quarterly performance breakdown",
    ],
  },
  {
    id: "macro",
    title: "Macro India",
    blurb: "RBI, inflation, budget, flows and crude.",
    prompts: [
      "What did the last RBI MPC mean for banks?",
      "How is India CPI trending and what's the impact?",
      "Union Budget winners and losers",
      "How do crude oil prices affect Indian markets?",
      "Latest FII vs DII flows — what's the read?",
    ],
  },
  {
    id: "sectors",
    title: "Sectors",
    blurb: "Sector outlooks across the market.",
    prompts: [
      "IT sector outlook for the next year",
      "Banking credit growth — where are we in the cycle?",
      "Auto sector: is the upcycle intact?",
      "Pharma sector tailwinds and risks",
      "Realty sector — is the run sustainable?",
    ],
  },
  {
    id: "compare",
    title: "Compare",
    blurb: "Head-to-head fundamental comparisons.",
    prompts: [
      "Tata Motors vs M&M",
      "HDFC Bank vs ICICI Bank",
      "TCS vs Infosys vs Wipro",
      "Asian Paints vs Berger Paints",
      "L&T vs Siemens",
    ],
  },
  {
    id: "beginner",
    title: "Beginner",
    blurb: "Plain-English explainers of the basics.",
    prompts: [
      "What is the P/E ratio in simple terms?",
      "How do mutual funds work?",
      "Large-cap vs mid-cap vs small-cap?",
      "What is the Sensex and how is it calculated?",
      "How is tax on equity gains calculated in India?",
    ],
  },
  {
    id: "charts",
    title: "Charts & TA",
    blurb: "Technical screens and chart reads.",
    prompts: [
      "Which large-caps are oversold on RSI?",
      "Stocks breaking multi-year highs",
      "Quality names trading below their 200-DMA",
      "Where is unusual volume showing up today?",
      "Nifty support and resistance levels",
    ],
  },
  {
    id: "longterm",
    title: "Long-term",
    blurb: "Compounders, moats and dividend payers.",
    prompts: [
      "Quality compounders for the long term",
      "Companies with durable economic moats",
      "Stocks with 20%+ ROCE consistently",
      "Reliable dividend-paying large-caps",
      "Where are we in the current market cycle?",
    ],
  },
  {
    id: "funds",
    title: "IPO / MF / ETF",
    blurb: "Primary market, funds and index products.",
    prompts: [
      "What are the upcoming IPOs?",
      "How have recent IPOs performed?",
      "Good SIP mutual funds to research",
      "Low-cost index ETFs in India",
      "What is a flexi-cap fund?",
    ],
  },
  {
    id: "portfolio",
    title: "Portfolio",
    blurb: "Health checks and housekeeping.",
    prompts: [
      "Is my portfolio too concentrated?",
      "How should I think about rebalancing?",
      "Why is one holding dragging my returns?",
      "What is tax-loss harvesting?",
      "How diversified should a retail portfolio be?",
    ],
  },
];

/** A fully worked analysis card — mirrors the real Reliance output captured live. */
export const RELIANCE_ANALYSIS: StockAnalysis = {
  name: "Reliance Industries",
  symbol: "RELIANCE",
  live: true,
  price: 1309.5,
  prevClose: 1328.1,
  change: -18.6,
  changePct: -1.4,
  sparkline: [1328, 1326, 1331, 1322, 1318, 1325, 1316, 1311, 1319, 1308, 1314, 1305, 1309.5],
  signal: "Cautious",
  signalNote: "rich valuation, soft momentum",
  scores: [
    { label: "Valuation", rating: "Rich", level: 1 },
    { label: "Momentum", rating: "Weak", level: 2 },
    { label: "Quality", rating: "Low", level: 1 },
  ],
  techChips: [
    { label: "Below 200-DMA", tone: "down" },
    { label: "50-DMA below 200", tone: "down" },
    { label: "RSI 47 · Neutral", tone: "neutral" },
    { label: "Volume 1.9× avg", tone: "warning" },
  ],
  low52: 1290,
  high52: 1612,
  pctFromLow: 2,
  pctFromHigh: -19,
  peStock: 22.8,
  peIndustry: 15,
  peAboveIndustryPct: 52,
  returns: [
    { label: "1D", pct: -1.4 },
    { label: "1W", pct: 1.3 },
    { label: "1M", pct: -2.0 },
    { label: "3M", pct: -5.9 },
    { label: "6M", pct: -14.8 },
    { label: "1Y", pct: -9.0 },
    { label: "3Y", pct: 9.0 },
  ],
  fundamentals: {
    marketCap: "₹18,45,904Cr.",
    peTtm: "22.8x (ind 15x)",
    industryPe: "15x",
    pb: "1.96x",
    roe: "9.25%",
    roce: "10.5%",
    divYield: "0.4%",
    range52w: "₹1,290 – ₹1,612",
  },
  sources: [
    { title: "Reliance Industries — Annual Report FY2021", domain: "bseindia.com", kind: "Filing", url: "https://www.bseindia.com" },
    { title: "Reliance Industries — Concall PPT", domain: "bseindia.com", kind: "Filing", url: "https://www.bseindia.com" },
    { title: "Reliance Industries — 49th AGM Presentation", domain: "bseindia.com", kind: "Filing", url: "https://www.bseindia.com" },
    { title: "Reliance Industries — Key ratios", domain: "screener.in", kind: "Screener", url: "https://www.screener.in" },
    { title: "RIL eyes new-energy ramp in FY26", domain: "economictimes.com", kind: "News", url: "https://economictimes.indiatimes.com" },
  ],
  snapshot: [
    "Reliance Industries — India's largest conglomerate spanning O2C, Jio telecom, retail, and a nascent new-energy vertical; FY26 revenue crossed ₹10.57L Cr (+9.8% YoY).",
    "Trades at 22.8x TTM earnings versus a ~15x industry median — a rich premium with momentum still below the 200-DMA.",
    "Quality screens soft this cycle: ROE ~9.3% and ROCE ~10.5% trail the franchise's historical band.",
  ],
};

/** Build a lightweight analysis from a quote so any stock can render a card in mock mode. */
export function analysisFromQuote(quote: StockQuote): StockAnalysis {
  const [highStr, lowStr] = quote.high_low.replace(/₹|,/g, "").split("/");
  const high52 = Number(highStr);
  const low52 = Number(lowStr);
  const price = quote.live_close;
  const up = quote.live_change_pct >= 0;
  const pe = Number(quote.stock_pe) || 0;
  const spark = Array.from({ length: 13 }, (_, i) =>
    +(quote.live_prev_close + (price - quote.live_prev_close) * (i / 12) + (Math.sin(i) * price * 0.004)).toFixed(2),
  );
  return {
    name: quote.stock_name,
    symbol: quote.nse_symbol,
    live: true,
    price,
    prevClose: quote.live_prev_close,
    change: quote.live_change,
    changePct: quote.live_change_pct,
    sparkline: spark,
    signal: up ? "Constructive" : "Cautious",
    signalNote: up ? "improving momentum" : "soft momentum, watch support",
    scores: [
      { label: "Valuation", rating: pe > 30 ? "Rich" : pe < 18 ? "Fair" : "Neutral", level: pe > 30 ? 1 : pe < 18 ? 4 : 3 },
      { label: "Momentum", rating: up ? "Strong" : "Weak", level: up ? 4 : 2 },
      { label: "Quality", rating: "Fair", level: 3 },
    ],
    techChips: [
      { label: price > (high52 + low52) / 2 ? "Above 200-DMA" : "Below 200-DMA", tone: price > (high52 + low52) / 2 ? "up" : "down" },
      { label: `RSI ${up ? 58 : 44} · Neutral`, tone: "neutral" },
      { label: `Volume ${(quote.volume / 9_000_000).toFixed(1)}× avg`, tone: "warning" },
    ],
    low52,
    high52,
    pctFromLow: Math.round(((price - low52) / low52) * 100),
    pctFromHigh: Math.round(((price - high52) / high52) * 100),
    peStock: pe,
    peIndustry: 18,
    peAboveIndustryPct: Math.round(((pe - 18) / 18) * 100),
    returns: [
      { label: "1D", pct: quote.live_change_pct },
      { label: "1W", pct: +(quote.live_change_pct * 1.7).toFixed(1) },
      { label: "1M", pct: +(quote.live_change_pct * 2.4).toFixed(1) },
      { label: "3M", pct: +(quote.live_change_pct * -3).toFixed(1) },
      { label: "6M", pct: +(quote.live_change_pct * 5).toFixed(1) },
      { label: "1Y", pct: +(quote.live_change_pct * 6).toFixed(1) },
      { label: "3Y", pct: 12.4 },
    ],
    fundamentals: {
      marketCap: quote.market_cap,
      peTtm: `${pe}x (ind 18x)`,
      industryPe: "18x",
      pb: "2.4x",
      roe: "14.2%",
      roce: "16.8%",
      divYield: "0.7%",
      range52w: `₹${low52.toLocaleString("en-IN")} – ₹${high52.toLocaleString("en-IN")}`,
    },
    sources: [
      { title: `${quote.stock_name} — Annual Report`, domain: "bseindia.com", kind: "Filing", url: "https://www.bseindia.com" },
      { title: `${quote.stock_name} — Key ratios`, domain: "screener.in", kind: "Screener", url: "https://www.screener.in" },
      { title: `${quote.stock_name} in focus today`, domain: "economictimes.com", kind: "News", url: "https://economictimes.indiatimes.com" },
    ],
    snapshot: [
      `${quote.stock_name} (${quote.nse_symbol}) trades at ${quote.current_price}, ${up ? "up" : "down"} ${Math.abs(quote.live_change_pct)}% on the day.`,
      `Valued at ${pe}x earnings with a market cap of ${quote.market_cap}.`,
      `52-week band of ₹${low52.toLocaleString("en-IN")}–₹${high52.toLocaleString("en-IN")}; currently ${Math.round(((price - low52) / low52) * 100)}% off the low.`,
    ],
  };
}

export function findQuote(symbolOrName: string): StockQuote | undefined {
  const s = symbolOrName.toLowerCase();
  return POPULAR_STOCKS.find(
    (q) =>
      q.nse_symbol.toLowerCase() === s ||
      q.stock_name.toLowerCase().includes(s) ||
      s.includes(q.stock_name.toLowerCase().split(" ")[0]),
  );
}
