"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Activity, Star, Zap } from "lucide-react";
import Link from "next/link";
import { INDICES } from "@/lib/mock/stocks";
import { usePopularQuotes } from "@/lib/use-quotes";
import { useWatchlist } from "@/lib/use-watchlist";
import { inr, pct } from "@/lib/utils";
import type { StockQuote } from "@/lib/types";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0,  filter: "blur(0px)" },
  transition: { delay, duration: 0.45, ease: "easeOut" as const },
});

export default function DashboardPage() {
  const { quotes } = usePopularQuotes();
  const wl = useWatchlist();
  const gainers = [...quotes].sort((a, b) => b.live_change_pct - a.live_change_pct).slice(0, 6);
  const losers  = [...quotes].sort((a, b) => a.live_change_pct - b.live_change_pct).slice(0, 5);
  const active  = [...quotes].sort((a, b) => b.volume - a.volume).slice(0, 5);
  const watchlist = wl.signedIn
    ? quotes.filter((q) => wl.symbols.includes(q.nse_symbol))
    : quotes.slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 space-y-5">

      {/* Page header */}
      <motion.div {...fadeUp(0)}>
        <div className="flex items-center gap-2">
          <h1
            className="text-2xl font-extrabold"
            style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}
          >
            Market Dashboard
          </h1>
          <span
            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide"
            style={{ background: "var(--up-soft)", color: "var(--up)" }}
          >
            <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} />
            LIVE
          </span>
        </div>
        <p className="mt-0.5 text-sm" style={{ color: "var(--fg-muted)" }}>
          Real-time snapshot · NSE / BSE
        </p>
      </motion.div>

      {/* ── Row 1: Indices (4-col) ─────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {INDICES.map((idx, i) => {
          const up = idx.changePct >= 0;
          return (
            <motion.div
              key={idx.name}
              {...fadeUp(0.04 + i * 0.04)}
              className="surface-card card-lift p-4 overflow-hidden relative"
            >
              {/* Subtle tinted glow dot */}
              <span
                aria-hidden="true"
                className="absolute -top-6 -right-6 h-20 w-20 rounded-full opacity-20 blur-2xl pointer-events-none"
                style={{ background: up ? "var(--up)" : "var(--down)" }}
              />
              <div className="text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-subtle)" }}>
                {idx.name}
              </div>
              <div className="mt-1.5 font-mono text-xl font-extrabold" style={{ color: "var(--fg-strong)" }}>
                {idx.value.toLocaleString("en-IN")}
              </div>
              <div
                className="mt-0.5 text-sm font-bold flex items-center gap-1"
                style={{ color: up ? "var(--up)" : "var(--down)" }}
              >
                {up ? "▲" : "▼"}
                <span>{Math.abs(idx.change).toFixed(2)}</span>
                <span className="opacity-70">({pct(idx.changePct)})</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Row 2: Gainers (×2) | Losers (×1) | Watchlist (×1) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Top Gainers — 2 cols */}
        <motion.div {...fadeUp(0.12)} className="sm:col-span-2 lg:col-span-2 surface-card card-lift p-4">
          <SectionHeader icon={<TrendingUp size={15} />} title="Top Gainers" color="var(--up)" />
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
            {gainers.map((s) => <Row key={s.nse_symbol} s={s} />)}
          </div>
        </motion.div>

        {/* Top Losers — 1 col */}
        <motion.div {...fadeUp(0.16)} className="surface-card card-lift p-4">
          <SectionHeader icon={<TrendingDown size={15} />} title="Top Losers" color="var(--down)" />
          <div className="mt-3 space-y-0.5">
            {losers.map((s) => <Row key={s.nse_symbol} s={s} />)}
          </div>
        </motion.div>

        {/* Watchlist — 1 col */}
        <motion.div {...fadeUp(0.20)} className="surface-card card-lift p-4 flex flex-col">
          <SectionHeader icon={<Star size={15} />} title="Watchlist" color="var(--warning)" />
          <div className="mt-3 flex-1 space-y-0.5">
            {wl.signedIn && wl.loaded && watchlist.length === 0 ? (
              <p className="px-2 py-4 text-center text-[12px]" style={{ color: "var(--fg-faint)" }}>
                Star a stock on its page to add it here.
              </p>
            ) : (
              watchlist.map((s) => <Row key={s.nse_symbol} s={s} />)
            )}
          </div>
          <Link
            href="/"
            className="mt-4 block text-center text-[11px] font-bold rounded-lg py-2 transition-colors hover:[background:var(--topbar-search-bg)]"
            style={{ color: "var(--brand)" }}
          >
            Ask Sage about these →
          </Link>
        </motion.div>
      </div>

      {/* ── Row 3: Popular (×3) | Most Active (×1) ─────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Popular stocks — 3 cols */}
        <motion.div {...fadeUp(0.22)} className="sm:col-span-2 lg:col-span-3 surface-card card-lift p-4">
          <SectionHeader icon={<Zap size={15} />} title="Popular Stocks" color="var(--brand)" />
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
            {quotes.slice(0, 12).map((s) => <Row key={s.nse_symbol} s={s} />)}
          </div>
        </motion.div>

        {/* Most Active — 1 col */}
        <motion.div {...fadeUp(0.26)} className="surface-card card-lift p-4">
          <SectionHeader icon={<Activity size={15} />} title="Most Active" color="var(--fg-muted)" />
          <div className="mt-3 space-y-0.5">
            {active.map((s) => <Row key={s.nse_symbol} s={s} />)}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm font-bold" style={{ color }}>
      {icon}
      {title}
    </div>
  );
}

function Row({ s }: { s: StockQuote }) {
  const up = s.live_change_pct >= 0;
  return (
    <Link
      href={`/stock/${s.nse_symbol}`}
      className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors hover:[background:var(--topbar-search-bg)]"
    >
      <span className="min-w-0">
        <span className="block truncate font-semibold leading-tight" style={{ color: "var(--fg)" }}>
          {s.nse_symbol}
        </span>
        <span className="block truncate text-[11px] leading-tight" style={{ color: "var(--fg-faint)" }}>
          {s.stock_name}
        </span>
      </span>
      <span className="text-right shrink-0">
        <span className="block font-mono font-medium" style={{ color: "var(--fg)" }}>
          {inr(s.live_close)}
        </span>
        <span
          className="block text-[11px] font-bold"
          style={{ color: up ? "var(--up)" : "var(--down)" }}
        >
          {up ? "+" : ""}{pct(s.live_change_pct)}
        </span>
      </span>
    </Link>
  );
}
