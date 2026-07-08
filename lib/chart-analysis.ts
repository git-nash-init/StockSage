/* ============================================================
   Client-safe chart analysis: RSI, MACD, pivot-based support/
   resistance, and simple double/triple top-bottom pattern
   detection. Pure functions over OHLCV candle arrays.
   ============================================================ */

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i + 1 < period) { out.push(null); continue; }
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += values[j];
    out.push(sum / period);
  }
  return out;
}

export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  const k = 2 / (period + 1);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i + 1 < period) { out.push(null); continue; }
    if (prev === null) {
      const seed = values.slice(i - period + 1, i + 1).reduce((s, v) => s + v, 0) / period;
      prev = seed;
    } else {
      prev = values[i] * k + prev * (1 - k);
    }
    out.push(prev);
  }
  return out;
}

/** RSI (14 by default) — returns null until enough data. */
export function rsiSeries(closes: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length <= period) return out;
  let gain = 0, loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gain += diff; else loss -= diff;
  }
  let avgGain = gain / period, avgLoss = loss / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const g = diff >= 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export interface MacdResult {
  macd: (number | null)[];
  signal: (number | null)[];
  hist: (number | null)[];
}

/** MACD (12, 26, 9). */
export function macdSeries(closes: number[], fast = 12, slow = 26, signalP = 9): MacdResult {
  const emaFast = ema(closes, fast);
  const emaSlow = ema(closes, slow);
  const macd = closes.map((_, i) => (emaFast[i] != null && emaSlow[i] != null ? emaFast[i]! - emaSlow[i]! : null));
  const macdValsOnly = macd.map((v) => v ?? 0);
  const signalRaw = ema(macdValsOnly, signalP);
  const firstValid = macd.findIndex((v) => v !== null);
  const signal = signalRaw.map((v, i) => (i - firstValid >= signalP - 1 && macd[i] !== null ? v : null));
  const hist = macd.map((v, i) => (v != null && signal[i] != null ? v - signal[i]! : null));
  return { macd, signal, hist };
}

export interface SRLevel {
  price: number;
  type: "support" | "resistance";
  label: string;
}

/** Cluster local pivot highs/lows into up to 3 support + 3 resistance levels. */
export function supportResistance(candles: Candle[], lookback = 3): SRLevel[] {
  if (candles.length < lookback * 2 + 1) return [];
  const highs: number[] = [];
  const lows: number[] = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const windowHigh = candles.slice(i - lookback, i + lookback + 1).map((c) => c.high);
    const windowLow = candles.slice(i - lookback, i + lookback + 1).map((c) => c.low);
    if (candles[i].high === Math.max(...windowHigh)) highs.push(candles[i].high);
    if (candles[i].low === Math.min(...windowLow)) lows.push(candles[i].low);
  }
  const cluster = (vals: number[], tolPct = 0.015): number[] => {
    const sorted = [...vals].sort((a, b) => a - b);
    const groups: number[][] = [];
    for (const v of sorted) {
      const last = groups[groups.length - 1];
      if (last && Math.abs(v - last[last.length - 1]) / v < tolPct) last.push(v);
      else groups.push([v]);
    }
    return groups
      .map((g) => ({ avg: g.reduce((s, x) => s + x, 0) / g.length, count: g.length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map((g) => g.avg);
  };
  const price = candles[candles.length - 1].close;
  const resistances = cluster(highs.filter((h) => h > price));
  const supports = cluster(lows.filter((l) => l < price));
  const levels: SRLevel[] = [
    ...resistances.sort((a, b) => a - b).map((p, i) => ({ price: p, type: "resistance" as const, label: `R${i + 1}` })),
    ...supports.sort((a, b) => b - a).map((p, i) => ({ price: p, type: "support" as const, label: `S${i + 1}` })),
  ];
  return levels;
}

export interface PatternHit {
  index: number; // candle index of the confirming pivot
  time: string;
  label: "Double Top" | "Double Bottom" | "Triple Top" | "Triple Bottom";
}

/** Heuristic detector: find 2-3 similarly-priced local extrema in sequence. */
export function detectPatterns(candles: Candle[], lookback = 4): PatternHit[] {
  if (candles.length < lookback * 2 + 5) return [];
  const pivots: { index: number; price: number; kind: "high" | "low" }[] = [];
  for (let i = lookback; i < candles.length - lookback; i++) {
    const windowHigh = candles.slice(i - lookback, i + lookback + 1).map((c) => c.high);
    const windowLow = candles.slice(i - lookback, i + lookback + 1).map((c) => c.low);
    if (candles[i].high === Math.max(...windowHigh)) pivots.push({ index: i, price: candles[i].high, kind: "high" });
    else if (candles[i].low === Math.min(...windowLow)) pivots.push({ index: i, price: candles[i].low, kind: "low" });
  }

  const hits: PatternHit[] = [];
  const tol = 0.02;
  for (let i = 0; i < pivots.length - 1; i++) {
    const a = pivots[i];
    // Triple check first (needs 3 consecutive same-kind pivots within tolerance)
    if (i + 2 < pivots.length) {
      const b = pivots[i + 1], c = pivots[i + 2];
      if (a.kind === b.kind && b.kind === c.kind) {
        const spread = (Math.max(a.price, b.price, c.price) - Math.min(a.price, b.price, c.price)) / a.price;
        if (spread < tol) {
          hits.push({
            index: c.index,
            time: candles[c.index].time,
            label: a.kind === "high" ? "Triple Top" : "Triple Bottom",
          });
          i += 2;
          continue;
        }
      }
    }
    // Double check
    if (i + 1 < pivots.length) {
      const b = pivots[i + 1];
      if (a.kind === b.kind) {
        const spread = Math.abs(a.price - b.price) / a.price;
        if (spread < tol) {
          hits.push({
            index: b.index,
            time: candles[b.index].time,
            label: a.kind === "high" ? "Double Top" : "Double Bottom",
          });
          i += 1;
        }
      }
    }
  }
  return hits.slice(-4); // keep the most recent few, avoid overcrowding the chart
}
