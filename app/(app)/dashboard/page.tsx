"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Activity, Star } from "lucide-react";
import Link from "next/link";
import { INDICES } from "@/lib/mock/stocks";
import { usePopularQuotes } from "@/lib/use-quotes";
import { inr, pct } from "@/lib/utils";
import type { StockQuote } from "@/lib/types";

export default function DashboardPage() {
  const { quotes } = usePopularQuotes();
  const gainers = [...quotes].sort((a, b) => b.live_change_pct - a.live_change_pct).slice(0, 5);
  const losers = [...quotes].sort((a, b) => a.live_change_pct - b.live_change_pct).slice(0, 5);
  const active = [...quotes].sort((a, b) => b.volume - a.volume).slice(0, 5);
  const watchlist = quotes.slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Dashboard
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Live snapshot of the Indian market · NSE/BSE
        </p>
      </div>

      {/* Indices */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {INDICES.map((idx, i) => {
          const up = idx.changePct >= 0;
          return (
            <motion.div
              key={idx.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="surface-card p-4"
            >
              <div className="text-xs font-semibold" style={{ color: "var(--fg-subtle)" }}>
                {idx.name}
              </div>
              <div className="mt-1 font-mono text-xl font-bold" style={{ color: "var(--fg-strong)" }}>
                {idx.value.toLocaleString("en-IN")}
              </div>
              <div className="text-sm font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                {up ? "▲" : "▼"} {Math.abs(idx.change)} ({pct(idx.changePct)})
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Movers */}
      <div className="grid gap-4 lg:grid-cols-3">
        <MoversCard title="Top Gainers" icon={<TrendingUp size={16} />} rows={gainers} tone="up" />
        <MoversCard title="Top Losers" icon={<TrendingDown size={16} />} rows={losers} tone="down" />
        <MoversCard title="Most Active" icon={<Activity size={16} />} rows={active} tone="neutral" />
      </div>

      {/* Watchlist + popular */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface-card p-4 lg:col-span-1">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
            <Star size={16} style={{ color: "var(--warning)" }} /> Your Watchlist
          </div>
          <div className="space-y-1">
            {watchlist.map((s) => (
              <Row key={s.nse_symbol} s={s} />
            ))}
          </div>
          <Link
            href="/"
            className="mt-3 block text-center text-xs font-semibold"
            style={{ color: "var(--brand)" }}
          >
            Ask Sage about these →
          </Link>
        </div>

        <div className="surface-card p-4 lg:col-span-2">
          <div className="mb-3 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
            Popular Stocks
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {quotes.slice(0, 10).map((s) => (
              <Row key={s.nse_symbol} s={s} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MoversCard({
  title,
  icon,
  rows,
  tone,
}: {
  title: string;
  icon: React.ReactNode;
  rows: StockQuote[];
  tone: "up" | "down" | "neutral";
}) {
  const color = tone === "up" ? "var(--up)" : tone === "down" ? "var(--down)" : "var(--fg-muted)";
  return (
    <div className="surface-card p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold" style={{ color }}>
        {icon} {title}
      </div>
      <div className="space-y-1">
        {rows.map((s) => (
          <Row key={s.nse_symbol} s={s} />
        ))}
      </div>
    </div>
  );
}

function Row({ s }: { s: StockQuote }) {
  const up = s.live_change_pct >= 0;
  return (
    <Link
      href="/"
      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:[background:var(--surface-2)]"
    >
      <span className="min-w-0">
        <span className="block truncate font-semibold" style={{ color: "var(--fg)" }}>
          {s.nse_symbol}
        </span>
        <span className="block truncate text-xs" style={{ color: "var(--fg-faint)" }}>
          {s.stock_name}
        </span>
      </span>
      <span className="text-right">
        <span className="block font-mono" style={{ color: "var(--fg)" }}>
          {inr(s.live_close)}
        </span>
        <span className="block text-xs font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
          {pct(s.live_change_pct)}
        </span>
      </span>
    </Link>
  );
}
