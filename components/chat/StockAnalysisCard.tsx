"use client";

import { motion } from "framer-motion";
import { Share2 } from "lucide-react";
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
      return { bg: "var(--up-soft)", fg: "var(--up)" };
    case "down":
      return { bg: "var(--down-soft)", fg: "var(--down)" };
    case "warning":
      return { bg: "color-mix(in srgb, var(--warning) 16%, transparent)", fg: "var(--warning)" };
    default:
      return { bg: "var(--surface-2)", fg: "var(--fg-muted)" };
  }
}

export function StockAnalysisCard({ a }: { a: StockAnalysis }) {
  const up = a.changePct >= 0;
  const markerPos = clamp(((a.price - a.low52) / (a.high52 - a.low52)) * 100, 0, 100);
  const peScaleMax = Math.max(a.peStock, a.peIndustry) * 1.6;
  const peStockPos = clamp((a.peStock / peScaleMax) * 100, 0, 100);
  const peIndPos = clamp((a.peIndustry / peScaleMax) * 100, 0, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card overflow-hidden"
      style={{ background: "var(--chat-surface)" }}
    >
      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold" style={{ color: "var(--fg-strong)" }}>
                {a.name}
              </h3>
              <span
                className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                style={{ background: "var(--brand-100)", color: "var(--brand-600)" }}
              >
                {a.symbol}
              </span>
              {a.live && (
                <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color: "var(--up)" }}>
                  <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} />
                  LIVE
                </span>
              )}
              <button
                aria-label="Share"
                className="grid h-7 w-7 place-items-center rounded-md"
                style={{ background: "var(--surface-2)", color: "var(--fg-subtle)" }}
              >
                <Share2 size={14} />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkline data={a.sparkline} up={up} />
            <div className="text-right">
              <div className="font-mono text-xl font-bold" style={{ color: "var(--fg-strong)" }}>
                {inr(a.price)}
              </div>
              <div className="text-sm font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                {up ? "▲" : "▼"} {inr(Math.abs(a.change))} ({pct(a.changePct)})
              </div>
            </div>
          </div>
        </div>

        {/* Signal */}
        <div className="mt-4 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: signalColor(a.signal) }} />
          <span className="font-bold" style={{ color: signalColor(a.signal) }}>
            {a.signal}
          </span>
          <span className="text-sm" style={{ color: "var(--fg-subtle)" }}>
            {a.signalNote}
          </span>
        </div>

        {/* Score meters */}
        <div
          className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl px-3 py-2.5"
          style={{ background: "var(--surface-2)" }}
        >
          {a.scores.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-sm">
              <span style={{ color: "var(--fg-subtle)" }}>{s.label}</span>
              <span className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: n <= s.level ? "var(--brand)" : "var(--border)" }}
                  />
                ))}
              </span>
              <span className="font-semibold" style={{ color: "var(--fg)" }}>
                {s.rating}
              </span>
            </div>
          ))}
        </div>

        {/* Tech chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {a.techChips.map((c) => {
            const col = chipColor(c.tone);
            return (
              <span
                key={c.label}
                className="rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{ background: col.bg, color: col.fg }}
              >
                {c.label}
              </span>
            );
          })}
        </div>

        {/* 52-week range */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            <span>52-WEEK RANGE</span>
            <span>
              <span style={{ color: "var(--up)" }}>{pct(a.pctFromLow, 0)} from low</span>
              <span className="mx-1">·</span>
              <span style={{ color: "var(--down)" }}>{a.pctFromHigh}% from high</span>
            </span>
          </div>
          <div
            className="relative mt-2 h-2 rounded-full"
            style={{ background: "linear-gradient(90deg,#f8a0a0,#fbca3e,#4ade80)" }}
          >
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2"
              style={{ left: `calc(${markerPos}% - 7px)`, background: "var(--surface)", borderColor: "var(--fg)" }}
            />
          </div>
          <div className="mt-1 flex justify-between text-xs" style={{ color: "var(--fg-muted)" }}>
            <span className="font-mono">{inr(a.low52, { decimals: 0 })}</span>
            <span className="font-mono">{inr(a.high52, { decimals: 0 })}</span>
          </div>
        </div>

        {/* Valuation P/E */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-subtle)" }}>
            <span>VALUATION · P/E</span>
            <span style={{ color: "var(--warning)" }}>
              {a.peAboveIndustryPct > 0 ? `${a.peAboveIndustryPct}% above industry` : `${Math.abs(a.peAboveIndustryPct)}% below industry`}
            </span>
          </div>
          <div className="relative mt-2 h-2 rounded-full" style={{ background: "linear-gradient(90deg,#22c55e,#38bdf8,#6366f1)" }}>
            <span
              className="absolute -top-1 h-1 w-0.5"
              style={{ left: `${peIndPos}%`, background: "var(--fg-faint)" }}
            />
            <span
              className="absolute top-1/2 h-3 w-1.5 -translate-y-1/2 rounded-sm"
              style={{ left: `calc(${peStockPos}% - 3px)`, background: "var(--fg)" }}
            />
          </div>
          <div className="mt-1 flex justify-between text-xs" style={{ color: "var(--fg-muted)" }}>
            <span>
              <span className="font-mono font-semibold" style={{ color: "var(--fg)" }}>{a.peStock}x</span> stock
            </span>
            <span>
              industry <span className="font-mono">{a.peIndustry}x</span>
            </span>
          </div>
        </div>

        {/* Timeframe returns */}
        <div className="mt-5 grid grid-cols-7 gap-1 rounded-xl px-1 py-2" style={{ background: "var(--surface-2)" }}>
          {a.returns.map((r) => (
            <div key={r.label} className="text-center">
              <div className="text-[10px] font-semibold" style={{ color: "var(--fg-faint)" }}>
                {r.label}
              </div>
              <div className="mt-0.5 text-xs font-bold" style={{ color: r.pct >= 0 ? "var(--up)" : "var(--down)" }}>
                {pct(r.pct, 1)}
              </div>
            </div>
          ))}
        </div>

        {/* Fundamentals grid */}
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
          <Fund label="Market cap" value={a.fundamentals.marketCap} />
          <Fund label="P/E (TTM)" value={a.fundamentals.peTtm} />
          <Fund label="P/B" value={a.fundamentals.pb} />
          <Fund label="ROE / ROCE" value={`${a.fundamentals.roe} / ${a.fundamentals.roce}`} />
          <Fund label="Div yield" value={a.fundamentals.divYield} />
          <Fund label="52-wk range" value={a.fundamentals.range52w} />
        </div>

        {/* Snapshot */}
        <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <div className="mb-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
            📌 Snapshot
          </div>
          <ul className="space-y-1.5 text-sm" style={{ color: "var(--fg-muted)" }}>
            {a.snapshot.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span style={{ color: "var(--brand)" }}>•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="border-t px-5 py-2.5 text-[11px]" style={{ borderColor: "var(--border)", color: "var(--fg-faint)" }}>
        Sage can make mistakes. Not investment advice.
      </p>
    </motion.div>
  );
}

function Fund({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>
        {label}
      </div>
      <div className="font-mono text-sm font-semibold" style={{ color: "var(--fg)" }}>
        {value}
      </div>
    </div>
  );
}
