"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Loader2, TrendingUp, TrendingDown, ChevronDown,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";
import { inr, pct } from "@/lib/utils";
import {
  rsiSeries, macdSeries, supportResistance, detectPatterns,
  type Candle,
} from "@/lib/chart-analysis";

type TF = "1W" | "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y" | "Max";
const TIMEFRAMES: TF[] = ["1W", "1M", "3M", "6M", "1Y", "3Y", "5Y", "Max"];
const TF_DAYS: Record<TF, number> = { "1W": 7, "1M": 30, "3M": 90, "6M": 182, "1Y": 365, "3Y": 1095, "5Y": 1825, Max: 3650 };
const RECENT_KEY = "stocksage-recent-charts";

function genCandles(seed: number, base: number, days: number): Candle[] {
  let price = base * 0.82;
  let s = seed;
  const rng = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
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
      open: +open.toFixed(2), high: +high.toFixed(2), low: +low.toFixed(2), close: +close.toFixed(2),
      volume: Math.round(500000 + rng() * 4000000),
    });
    price = close;
  }
  return out;
}

function readRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); } catch { return []; }
}
function pushRecent(symbol: string) {
  const list = readRecent().filter((s) => s !== symbol);
  list.unshift(symbol);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
}

interface HoverOhlc { time: string; open: number; high: number; low: number; close: number; volume: number; rsi: number | null }

export function ChartWorkspace({ initialSymbol }: { initialSymbol: string }) {
  const { theme } = useTheme();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [symbol, setSymbol] = useState(initialSymbol.toUpperCase());
  const [tf, setTf] = useState<TF>("6M");
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("linear");
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  const [showSR, setShowSR] = useState(true);
  const [showPatterns, setShowPatterns] = useState(true);
  const [mas, setMas] = useState({ 20: true, 50: false, 200: false });

  const [hover, setHover] = useState<HoverOhlc | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [quote, setQuote] = useState<{ name: string; price: number; changePct: number } | null>(null);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiFocusDate, setAiFocusDate] = useState<string | null>(null);

  const candlesRef = useRef<Candle[]>([]);
  const srRef = useRef(showSR);
  const patternsRef = useRef(showPatterns);
  srRef.current = showSR;
  patternsRef.current = showPatterns;

  useEffect(() => { setRecent(readRecent()); }, []);
  useEffect(() => {
    pushRecent(symbol);
    setRecent(readRecent());
    fetch(`/api/quote/${symbol}`).then((r) => (r.ok ? r.json() : null)).then((q) => {
      if (q) setQuote({ name: q.stock_name, price: q.live_close, changePct: q.live_change_pct });
    }).catch(() => {});
  }, [symbol]);

  const runAiAnalysis = useCallback(
    async (focusCandle?: Candle) => {
      setAiOpen(true);
      setAiLoading(true);
      setAiText(null);
      setAiFocusDate(focusCandle?.time ?? null);
      const candles = candlesRef.current;
      const closes = candles.map((c) => c.close);
      const rsi = rsiSeries(closes);
      const lastRsi = rsi[rsi.length - 1];
      const sr = supportResistance(candles);
      const patterns = detectPatterns(candles).map((p) => p.label);
      const techChips: string[] = [];
      if (lastRsi != null) techChips.push(`RSI ${Math.round(lastRsi)}`);
      try {
        const res = await fetch("/api/chart-narrative", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            symbol,
            name: quote?.name ?? symbol,
            price: quote?.price ?? candles[candles.length - 1]?.close ?? 0,
            changePct: quote?.changePct ?? 0,
            techChips,
            patterns,
            srLevels: sr.map((s) => ({ label: s.label, price: s.price, type: s.type })),
            focusCandle: focusCandle
              ? {
                  date: focusCandle.time,
                  open: focusCandle.open,
                  high: focusCandle.high,
                  low: focusCandle.low,
                  close: focusCandle.close,
                  changePct: +(((focusCandle.close - focusCandle.open) / focusCandle.open) * 100).toFixed(2),
                }
              : undefined,
          }),
        });
        if (res.status === 429) {
          setAiText("You've hit today's AI limit. Try again after it resets.");
        } else if (res.ok) {
          const d = await res.json();
          setAiText(d.text);
        } else {
          setAiText("I couldn't reach the AI service just now.");
        }
      } catch {
        setAiText("I couldn't reach the AI service just now.");
      } finally {
        setAiLoading(false);
      }
    },
    [symbol, quote],
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const {
        createChart, CandlestickSeries, HistogramSeries, LineSeries, LineStyle,
        createSeriesMarkers, PriceScaleMode,
      } = await import("lightweight-charts");
      if (disposed) return;

      const css = getComputedStyle(document.documentElement);
      const fg = css.getPropertyValue("--fg-muted").trim() || "#888";
      const grid = css.getPropertyValue("--border").trim() || "#222";
      const upColor = "#16a34a";
      const downColor = "#dc2626";

      const chart = createChart(el, {
        layout: { background: { color: "transparent" }, textColor: fg, fontFamily: "var(--font-ui)" },
        grid: { vertLines: { color: grid }, horzLines: { color: grid } },
        rightPriceScale: { borderColor: grid, mode: scaleMode === "log" ? PriceScaleMode.Logarithmic : PriceScaleMode.Normal },
        timeScale: { borderColor: grid, timeVisible: false },
        autoSize: true,
        crosshair: { mode: 0 },
      });

      const displayDays = TF_DAYS[tf];
      const fetchDays = Math.min(3800, displayDays + 260);

      let data: Candle[] = [];
      try {
        const res = await fetch(`/api/history/${symbol}?days=${fetchDays}`);
        if (res.ok) {
          const json = await res.json();
          data = json.candles as Candle[];
        }
      } catch { /* fall back below */ }
      if (disposed) { chart.remove(); return; }
      if (data.length < 5) {
        const stock = POPULAR_STOCKS.find((s) => s.nse_symbol === symbol) ?? POPULAR_STOCKS[0];
        data = genCandles(symbol.split("").reduce((a, c) => a + c.charCodeAt(0), 0), stock.live_close, fetchDays);
      }

      const closesAll = data.map((c) => c.close);
      const rsiAll = rsiSeries(closesAll);
      const macdAll = macdSeries(closesAll);

      const display = data.slice(-displayDays);
      const displayStart = data.length - display.length;
      candlesRef.current = display;

      // ── Pane 0: candlesticks + MAs ──────────────────────────
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor, downColor, borderUpColor: upColor, borderDownColor: downColor, wickUpColor: upColor, wickDownColor: downColor,
      }, 0);
      candleSeries.setData(display);

      const maColors: Record<number, string> = { 20: "#38bdf8", 50: "#f59e0b", 200: "#a855f7" };
      ([20, 50, 200] as const).forEach((period) => {
        if (!mas[period]) return;
        const full = closesAll.map((_, i) => {
          if (i + 1 < period) return null;
          let sum = 0;
          for (let j = i - period + 1; j <= i; j++) sum += closesAll[j];
          return sum / period;
        });
        const lineData = full
          .slice(displayStart)
          .map((v, i) => (v != null ? { time: display[i].time, value: +v.toFixed(2) } : null))
          .filter((v): v is { time: string; value: number } => v != null);
        if (lineData.length) {
          const line = chart.addSeries(LineSeries, { color: maColors[period], lineWidth: 2, priceLineVisible: false }, 0);
          line.setData(lineData);
        }
      });

      // Support/resistance
      if (showSR) {
        const levels = supportResistance(display);
        levels.forEach((lvl) => {
          candleSeries.createPriceLine({
            price: lvl.price,
            color: lvl.type === "resistance" ? downColor : upColor,
            lineWidth: 1,
            lineStyle: LineStyle.Dashed,
            axisLabelVisible: true,
            title: lvl.label,
          });
        });
      }

      // Pattern markers
      if (showPatterns) {
        const hits = detectPatterns(display);
        const markers = hits.map((h) => ({
          time: h.time,
          position: (h.label.includes("Top") ? "aboveBar" : "belowBar") as "aboveBar" | "belowBar",
          color: h.label.includes("Top") ? downColor : upColor,
          shape: (h.label.includes("Top") ? "arrowDown" : "arrowUp") as "arrowDown" | "arrowUp",
          text: h.label,
        }));
        if (markers.length) createSeriesMarkers(candleSeries, markers);
      }

      // ── Pane 1: volume ───────────────────────────────────────
      if (showVolume) {
        chart.addPane();
        const volSeries = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceLineVisible: false }, 1);
        volSeries.setData(display.map((c) => ({ time: c.time, value: c.volume ?? 0, color: c.close >= c.open ? `${upColor}80` : `${downColor}80` })));
        chart.panes()[1]?.setHeight(70);
      }

      // ── Pane N: RSI ──────────────────────────────────────────
      let rsiPaneIdx = -1;
      if (showRSI) {
        chart.addPane();
        rsiPaneIdx = chart.panes().length - 1;
        const rsiLine = chart.addSeries(LineSeries, { color: "#a855f7", lineWidth: 2, priceLineVisible: false }, rsiPaneIdx);
        const rsiData = rsiAll.slice(displayStart).map((v, i) => (v != null ? { time: display[i].time, value: +v.toFixed(1) } : null)).filter((v): v is { time: string; value: number } => v != null);
        rsiLine.setData(rsiData);
        rsiLine.createPriceLine({ price: 70, color: downColor, lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: true, title: "70" });
        rsiLine.createPriceLine({ price: 30, color: upColor, lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: true, title: "30" });
        chart.panes()[rsiPaneIdx]?.setHeight(90);
      }

      // ── Pane N: MACD ─────────────────────────────────────────
      if (showMACD) {
        chart.addPane();
        const macdPaneIdx = chart.panes().length - 1;
        const macdLine = chart.addSeries(LineSeries, { color: "#38bdf8", lineWidth: 2, priceLineVisible: false }, macdPaneIdx);
        const signalLine = chart.addSeries(LineSeries, { color: "#f59e0b", lineWidth: 2, priceLineVisible: false }, macdPaneIdx);
        const histSeries = chart.addSeries(HistogramSeries, { priceLineVisible: false }, macdPaneIdx);
        const dMacd = macdAll.macd.slice(displayStart);
        const dSignal = macdAll.signal.slice(displayStart);
        const dHist = macdAll.hist.slice(displayStart);
        macdLine.setData(dMacd.map((v, i) => v != null ? { time: display[i].time, value: +v.toFixed(2) } : null).filter((v): v is { time: string; value: number } => v != null));
        signalLine.setData(dSignal.map((v, i) => v != null ? { time: display[i].time, value: +v.toFixed(2) } : null).filter((v): v is { time: string; value: number } => v != null));
        histSeries.setData(dHist.map((v, i) => v != null ? { time: display[i].time, value: +v.toFixed(2), color: v >= 0 ? `${upColor}80` : `${downColor}80` } : null).filter((v): v is { time: string; value: number; color: string } => v != null));
        chart.panes()[macdPaneIdx]?.setHeight(90);
      }

      chart.timeScale().fitContent();

      // ── Crosshair OHLC readout ───────────────────────────────
      const updateHover = (idx: number) => {
        const c = display[idx];
        if (!c) return;
        const r = rsiAll[displayStart + idx];
        setHover({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume ?? 0, rsi: r ?? null });
      };
      updateHover(display.length - 1);

      chart.subscribeCrosshairMove((param) => {
        if (!param.time) return;
        const idx = display.findIndex((c) => c.time === param.time);
        if (idx >= 0) updateHover(idx);
      });

      chart.subscribeClick((param) => {
        if (!param.time) return;
        const idx = display.findIndex((c) => c.time === param.time);
        if (idx >= 0) void runAiAnalysis(display[idx]);
      });

      cleanup = () => chart.remove();
    })();

    return () => { disposed = true; cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, tf, theme, scaleMode, showVolume, showRSI, showMACD, showSR, showPatterns, mas[20], mas[50], mas[200]]);

  const up = quote ? quote.changePct >= 0 : true;
  const displayed = hover;

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-3 px-4 py-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
            Advanced Chart
          </h1>
          <p className="text-sm flex items-center gap-2" style={{ color: "var(--fg-muted)" }}>
            {quote?.name ?? symbol} · {symbol}.NS
            {quote && (
              <span className="flex items-center gap-1 font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {pct(quote.changePct)}
              </span>
            )}
          </p>
        </div>
        <SymbolPicker value={symbol} onChange={(s) => { setSymbol(s); router.replace(`/chart?symbol=${s}`); }} />
      </div>

      {/* Recently viewed */}
      {recent.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="shrink-0 text-[11px] font-semibold" style={{ color: "var(--fg-faint)" }}>Recently viewed</span>
          {recent.filter((s) => s !== symbol).slice(0, 6).map((s) => (
            <button
              key={s}
              onClick={() => { setSymbol(s); router.replace(`/chart?symbol=${s}`); }}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors hover:[background:var(--topbar-search-bg)]"
              style={{ border: "1px solid var(--glass-border)", color: "var(--fg-muted)" }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg p-0.5" style={{ background: "var(--topbar-search-bg)" }}>
          {TIMEFRAMES.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
              style={{ background: tf === t ? "var(--brand-500)" : "transparent", color: tf === t ? "#fff" : "var(--fg-muted)" }}
            >
              {t}
            </button>
          ))}
        </div>

        <ToggleChip active={scaleMode === "log"} onClick={() => setScaleMode((m) => (m === "log" ? "linear" : "log"))} label={scaleMode === "log" ? "LOG" : "LIN"} />
        <span className="mx-0.5 h-5 w-px" style={{ background: "var(--glass-border)" }} />
        {([20, 50, 200] as const).map((p) => (
          <ToggleChip key={p} active={mas[p]} onClick={() => setMas((m) => ({ ...m, [p]: !m[p] }))} label={`${p}DMA`} />
        ))}
        <span className="mx-0.5 h-5 w-px" style={{ background: "var(--glass-border)" }} />
        <ToggleChip active={showVolume} onClick={() => setShowVolume((v) => !v)} label="Volume" />
        <ToggleChip active={showRSI} onClick={() => setShowRSI((v) => !v)} label="RSI" />
        <ToggleChip active={showMACD} onClick={() => setShowMACD((v) => !v)} label="MACD" />
        <ToggleChip active={showSR} onClick={() => setShowSR((v) => !v)} label="S/R" />
        <ToggleChip active={showPatterns} onClick={() => setShowPatterns((v) => !v)} label="Patterns" />

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => runAiAnalysis()}
          className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow"
          style={{ background: "var(--brand-gradient)" }}
        >
          <Sparkles size={13} /> AI Analysis
        </motion.button>
      </div>

      {/* OHLC readout */}
      {displayed && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-3 py-2 text-xs font-mono" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
          <span style={{ color: "var(--fg-faint)" }}>{displayed.time}</span>
          <span><span style={{ color: "var(--fg-faint)" }}>O</span> <span style={{ color: "var(--fg)" }}>{displayed.open.toFixed(2)}</span></span>
          <span><span style={{ color: "var(--fg-faint)" }}>H</span> <span style={{ color: "var(--up)" }}>{displayed.high.toFixed(2)}</span></span>
          <span><span style={{ color: "var(--fg-faint)" }}>L</span> <span style={{ color: "var(--down)" }}>{displayed.low.toFixed(2)}</span></span>
          <span><span style={{ color: "var(--fg-faint)" }}>C</span> <span style={{ color: "var(--fg)" }}>{displayed.close.toFixed(2)}</span></span>
          <span><span style={{ color: "var(--fg-faint)" }}>Vol</span> <span style={{ color: "var(--fg-muted)" }}>{(displayed.volume / 1e5).toFixed(1)}L</span></span>
          {displayed.rsi != null && (
            <span><span style={{ color: "var(--fg-faint)" }}>RSI</span> <span style={{ color: displayed.rsi > 70 ? "var(--down)" : displayed.rsi < 30 ? "var(--up)" : "var(--fg-muted)" }}>{displayed.rsi.toFixed(1)}</span></span>
          )}
          <span className="ml-auto text-[10px]" style={{ color: "var(--fg-faint)" }}>Click a candle to ask why it moved</span>
        </div>
      )}

      {/* Chart */}
      <div className="surface-card min-h-0 flex-1 p-2">
        <div ref={containerRef} className="h-full min-h-[420px] w-full" />
      </div>

      {/* AI panel */}
      <AnimatePresence>
        {aiOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="liquid-glass overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: "var(--brand-gradient)" }}>
              <Sparkles size={14} className="text-white" />
              <span className="text-xs font-bold text-white">
                {aiFocusDate ? `Why ${symbol} moved on ${aiFocusDate}` : `AI read on ${symbol}`}
              </span>
              <button onClick={() => setAiOpen(false)} className="ml-auto text-white/80 hover:text-white" aria-label="Close">
                <ChevronDown size={15} />
              </button>
            </div>
            <div className="p-4 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              {aiLoading ? (
                <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Reading the chart…</span>
              ) : (
                aiText
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToggleChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors"
      style={{ background: active ? "var(--brand-100)" : "var(--topbar-search-bg)", color: active ? "var(--brand-600)" : "var(--fg-muted)" }}
    >
      {label}
    </button>
  );
}

function SymbolPicker({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg px-3 py-2 text-sm outline-none"
      style={{ background: "var(--surface)", border: "1px solid var(--glass-border)", color: "var(--fg)" }}
    >
      {POPULAR_STOCKS.map((s) => (
        <option key={s.nse_symbol} value={s.nse_symbol}>{s.nse_symbol} — {s.stock_name}</option>
      ))}
    </select>
  );
}

