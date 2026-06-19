"use client";

import { useEffect, useRef, useState } from "react";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";
import { useTheme } from "@/components/theme-provider";

type TF = "1M" | "3M" | "6M" | "1Y";
const TIMEFRAMES: TF[] = ["1M", "3M", "6M", "1Y"];
const TF_DAYS: Record<TF, number> = { "1M": 22, "3M": 66, "6M": 132, "1Y": 252 };

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

function genCandles(seed: number, base: number, days: number): Candle[] {
  let price = base * 0.82;
  let s = seed;
  const rng = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: Candle[] = [];
  const start = new Date();
  start.setDate(start.getDate() - days);
  for (let i = 0; i < days; i++) {
    const drift = (base - price) * 0.01;
    const open = price;
    const change = (rng() - 0.48) * base * 0.022 + drift;
    const close = Math.max(1, open + change);
    const high = Math.max(open, close) * (1 + rng() * 0.012);
    const low = Math.min(open, close) * (1 - rng() * 0.012);
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    out.push({
      time: d.toISOString().slice(0, 10),
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      close: +close.toFixed(2),
    });
    price = close;
  }
  return out;
}

function sma(data: Candle[], period: number) {
  const out: { time: string; value: number }[] = [];
  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1);
    out.push({ time: data[i].time, value: +(slice.reduce((s, c) => s + c.close, 0) / period).toFixed(2) });
  }
  return out;
}

export default function ChartPage() {
  const { theme } = useTheme();
  const [symbol, setSymbol] = useState("RELIANCE");
  const [tf, setTf] = useState<TF>("6M");
  const [showSma, setShowSma] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const { createChart, CandlestickSeries, LineSeries } = await import("lightweight-charts");
      if (disposed) return;
      const css = getComputedStyle(document.documentElement);
      const fg = css.getPropertyValue("--fg-muted").trim() || "#888";
      const grid = css.getPropertyValue("--border").trim() || "#222";

      const chart = createChart(el, {
        layout: { background: { color: "transparent" }, textColor: fg, fontFamily: "var(--font-ui)" },
        grid: { vertLines: { color: grid }, horzLines: { color: grid } },
        rightPriceScale: { borderColor: grid },
        timeScale: { borderColor: grid, timeVisible: false },
        autoSize: true,
        crosshair: { mode: 0 },
      });

      const stock = POPULAR_STOCKS.find((s) => s.nse_symbol === symbol) ?? POPULAR_STOCKS[0];
      let data: Candle[] = [];
      try {
        const res = await fetch(`/api/history/${symbol}?days=${Math.round(TF_DAYS[tf] * 1.55) + 40}`);
        if (res.ok) {
          const json = await res.json();
          data = (json.candles as Candle[]).slice(-TF_DAYS[tf]);
        }
      } catch {
        /* fall back below */
      }
      if (disposed) {
        chart.remove();
        return;
      }
      if (data.length < 5) {
        data = genCandles(
          symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0),
          stock.live_close,
          TF_DAYS[tf],
        );
      }

      const candles = chart.addSeries(CandlestickSeries, {
        upColor: "#16a34a",
        downColor: "#dc2626",
        borderUpColor: "#16a34a",
        borderDownColor: "#dc2626",
        wickUpColor: "#16a34a",
        wickDownColor: "#dc2626",
      });
      candles.setData(data);

      if (showSma && data.length > 20) {
        const line = chart.addSeries(LineSeries, { color: "#04a37d", lineWidth: 2 });
        line.setData(sma(data, 20));
      }
      chart.timeScale().fitContent();
      cleanup = () => chart.remove();
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [symbol, tf, showSma, theme]);

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
            Advanced Chart
          </h1>
          <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
            Candlesticks with indicators · {symbol}.NS
          </p>
        </div>
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="rounded-lg px-3 py-2 text-sm outline-none"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--fg)" }}
        >
          {POPULAR_STOCKS.map((s) => (
            <option key={s.nse_symbol} value={s.nse_symbol}>
              {s.nse_symbol} — {s.stock_name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg p-0.5" style={{ background: "var(--surface-2)" }}>
          {TIMEFRAMES.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                background: tf === t ? "var(--brand-500)" : "transparent",
                color: tf === t ? "#fff" : "var(--fg-muted)",
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowSma((v) => !v)}
          className="rounded-lg px-3 py-1.5 text-xs font-semibold"
          style={{
            background: showSma ? "var(--brand-100)" : "var(--surface-2)",
            color: showSma ? "var(--brand-600)" : "var(--fg-muted)",
          }}
        >
          SMA 20
        </button>
      </div>

      <div className="surface-card min-h-0 flex-1 p-2">
        <div ref={containerRef} className="h-full min-h-[360px] w-full" />
      </div>
    </div>
  );
}
