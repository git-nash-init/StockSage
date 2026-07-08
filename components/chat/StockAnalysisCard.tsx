"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Share2, TrendingUp, TrendingDown } from "lucide-react";
import type { StockAnalysis, Signal, TechChip } from "@/lib/types";
import { Sparkline } from "./Sparkline";
import { inr, pct, clamp } from "@/lib/utils";

function signalColor(signal: Signal): string {
  switch (signal) {
    case "Bullish":
    case "Constructive":
      return "var(--up)";
    case "Neutral":
      return "var(--hold)";
    case "Cautious":
      return "var(--rose)";
    case "Bearish":
      return "var(--down)";
  }
}

function chipColor(tone: TechChip["tone"]) {
  switch (tone) {
    case "up":
      return { bg: "var(--up-soft)",   fg: "var(--up)" };
    case "down":
      return { bg: "var(--down-soft)", fg: "var(--down)" };
    case "warning":
      return { bg: "color-mix(in srgb, var(--warning) 15%, transparent)", fg: "var(--warning)" };
    default:
      return { bg: "var(--topbar-search-bg)", fg: "var(--fg-muted)" };
  }
}

export function StockAnalysisCard({ a }: { a: StockAnalysis }) {
  const up        = a.changePct >= 0;
  const markerPos = clamp(((a.price - a.low52) / (a.high52 - a.low52)) * 100, 0, 100);
  const peScaleMax  = Math.max(a.peStock, a.peIndustry) * 1.6;
  const peStockPos  = clamp((a.peStock   / peScaleMax) * 100, 0, 100);
  const peIndPos    = clamp((a.peIndustry / peScaleMax) * 100, 0, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0,  filter: "blur(0px)" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="liquid-glass overflow-hidden"
    >
      {/* ── Gradient header band ─────────────────────────── */}
      <div
        className="relative px-5 pt-5 pb-4 overflow-hidden"
        style={{
          background: up
            ? "linear-gradient(135deg, rgba(22,163,74,0.10) 0%, transparent 60%)"
            : "linear-gradient(135deg, rgba(220,38,38,0.08) 0%, transparent 60%)",
        }}
      >
        {/* Glow orb */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full blur-3xl opacity-20"
          style={{ background: up ? "var(--up)" : "var(--down)" }}
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold leading-tight" style={{ color: "var(--fg-strong)" }}>
                {a.name}
              </h3>
              <Link
                href={`/stock/${a.symbol}`}
                className="rounded-lg px-2 py-0.5 text-[11px] font-bold transition-colors hover:brightness-110"
                style={{ background: "var(--topbar-search-bg)", color: "var(--brand)", border: "1px solid var(--glass-border)" }}
              >
                {a.symbol} →
              </Link>
              {a.live && (
                <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color: "var(--up)" }}>
                  <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} />
                  LIVE
                </span>
              )}
            </div>

            {/* Signal */}
            <div className="mt-2 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: signalColor(a.signal), boxShadow: `0 0 6px ${signalColor(a.signal)}` }}
              />
              <span className="font-bold text-sm" style={{ color: signalColor(a.signal) }}>
                {a.signal}
              </span>
              <span className="text-sm" style={{ color: "var(--fg-subtle)" }}>
                {a.signalNote}
              </span>
            </div>
          </div>

          {/* Price block */}
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Sparkline data={a.sparkline} up={up} />
            <div className="font-mono text-xl font-extrabold" style={{ color: "var(--fg-strong)" }}>
              {inr(a.price)}
            </div>
            <div
              className="flex items-center gap-1 text-sm font-bold"
              style={{ color: up ? "var(--up)" : "var(--down)" }}
            >
              {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {inr(Math.abs(a.change))} ({pct(a.changePct)})
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 space-y-4">
        {/* Score meters */}
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl px-3 py-2.5"
          style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}
        >
          {a.scores.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-sm">
              <span style={{ color: "var(--fg-subtle)" }}>{s.label}</span>
              <span className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className="h-1.5 w-1.5 rounded-full transition-colors"
                    style={{
                      background: n <= s.level ? "var(--brand)" : "var(--border)",
                      boxShadow:  n <= s.level ? "0 0 4px color-mix(in srgb, var(--brand) 60%, transparent)" : "none",
                    }}
                  />
                ))}
              </span>
              <span className="font-semibold text-xs" style={{ color: "var(--fg)" }}>
                {s.rating}
              </span>
            </div>
          ))}
        </div>

        {/* Tech chips */}
        <div className="flex flex-wrap gap-2">
          {a.techChips.map((c) => {
            const col = chipColor(c.tone);
            return (
              <span
                key={c.label}
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{ background: col.bg, color: col.fg, border: `1px solid color-mix(in srgb, ${col.fg} 20%, transparent)` }}
              >
                {c.label}
              </span>
            );
          })}
        </div>

        {/* 52-week range */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold tracking-wide mb-2" style={{ color: "var(--fg-subtle)" }}>
            <span>52-WEEK RANGE</span>
            <span>
              <span style={{ color: "var(--up)" }}>{pct(a.pctFromLow, 0)} from low</span>
              <span className="mx-1 opacity-40">·</span>
              <span style={{ color: "var(--down)" }}>{a.pctFromHigh}% from high</span>
            </span>
          </div>
          <div
            className="relative h-2 rounded-full"
            style={{ background: "linear-gradient(90deg,#f87171,#fbbf24,#4ade80)" }}
          >
            <span
              className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 shadow-md"
              style={{ left: `calc(${markerPos}% - 8px)`, background: "var(--glass-bg)", borderColor: "var(--fg-strong)" }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-xs" style={{ color: "var(--fg-muted)" }}>
            <span className="font-mono">{inr(a.low52,  { decimals: 0 })}</span>
            <span className="font-mono">{inr(a.high52, { decimals: 0 })}</span>
          </div>
        </div>

        {/* P/E Valuation */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold tracking-wide mb-2" style={{ color: "var(--fg-subtle)" }}>
            <span>VALUATION · P/E</span>
            <span style={{ color: "var(--warning)" }}>
              {a.peAboveIndustryPct > 0
                ? `${a.peAboveIndustryPct}% above industry`
                : `${Math.abs(a.peAboveIndustryPct)}% below industry`}
            </span>
          </div>
          <div
            className="relative h-2 rounded-full"
            style={{ background: "linear-gradient(90deg,#22c55e,#38bdf8,#6366f1)" }}
          >
            <span
              className="absolute -top-1 h-1 w-0.5"
              style={{ left: `${peIndPos}%`, background: "var(--fg-faint)" }}
            />
            <span
              className="absolute top-1/2 h-3.5 w-1.5 -translate-y-1/2 rounded-sm shadow"
              style={{ left: `calc(${peStockPos}% - 3px)`, background: "var(--fg)" }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-xs" style={{ color: "var(--fg-muted)" }}>
            <span>
              <span className="font-mono font-semibold" style={{ color: "var(--fg)" }}>{a.peStock}x</span> stock
            </span>
            <span>
              industry <span className="font-mono">{a.peIndustry}x</span>
            </span>
          </div>
        </div>

        {/* Timeframe returns */}
        <div
          className="grid grid-cols-7 gap-1 rounded-xl px-2 py-3"
          style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}
        >
          {a.returns.map((r) => (
            <div key={r.label} className="text-center">
              <div className="text-[10px] font-semibold mb-0.5" style={{ color: "var(--fg-faint)" }}>
                {r.label}
              </div>
              <div className="text-xs font-bold" style={{ color: r.pct >= 0 ? "var(--up)" : "var(--down)" }}>
                {pct(r.pct, 1)}
              </div>
            </div>
          ))}
        </div>

        {/* Fundamentals grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Fund label="Market cap"   value={a.fundamentals.marketCap} />
          <Fund label="P/E (TTM)"    value={a.fundamentals.peTtm} />
          <Fund label="P/B"          value={a.fundamentals.pb} />
          <Fund label="ROE / ROCE"   value={`${a.fundamentals.roe} / ${a.fundamentals.roce}`} />
          <Fund label="Div yield"    value={a.fundamentals.divYield} />
          <Fund label="52-wk range"  value={a.fundamentals.range52w} />
        </div>

        {/* Snapshot */}
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}
        >
          <div className="mb-2.5 flex items-center gap-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--brand)", boxShadow: "0 0 6px var(--brand)" }}
            />
            Snapshot
          </div>
          <ul className="space-y-2 text-sm" style={{ color: "var(--fg-muted)" }}>
            {a.snapshot.map((s, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ background: "var(--brand)", opacity: 0.6 }} />
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Share */}
        <button
          aria-label="Share analysis"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:[background:var(--topbar-search-bg)]"
          style={{ color: "var(--fg-subtle)", border: "1px solid var(--glass-border)" }}
        >
          <Share2 size={13} /> Share this analysis
        </button>
      </div>

      <p
        className="border-t px-5 py-2.5 text-[11px]"
        style={{ borderColor: "var(--glass-border)", color: "var(--fg-faint)" }}
      >
        Sage can make mistakes. Not investment advice.
      </p>
    </motion.div>
  );
}

function Fund({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] mb-0.5" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className="font-mono text-sm font-semibold" style={{ color: "var(--fg)" }}>{value}</div>
    </div>
  );
}
