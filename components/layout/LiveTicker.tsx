"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUI } from "@/components/layout/ui-context";
import { usePopularQuotes } from "@/lib/use-quotes";
import { inr, pct } from "@/lib/utils";

export function LiveTicker() {
  const { tickerOpen, setTickerOpen } = useUI();
  const { quotes, live } = usePopularQuotes();
  const items = [...quotes, ...quotes];

  const isMarketOpen = quotes.some((q) => !q.stale);

  return (
    <div
      className="shrink-0 relative"
      style={{
        background:           "var(--topbar-bg)",
        backdropFilter:       "blur(16px) saturate(160%)",
        WebkitBackdropFilter: "blur(16px) saturate(160%)",
        borderBottom:         "1px solid var(--topbar-border)",
      }}
    >
      <div className="flex items-center h-9">
        {/* Status badge */}
        <button
          onClick={() => setTickerOpen(!tickerOpen)}
          className="flex h-full items-center gap-2 px-3 text-xs font-medium shrink-0"
          aria-expanded={tickerOpen}
        >
          <span
            className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide"
            style={{
              background: isMarketOpen ? "var(--up-soft)" : "var(--topbar-search-bg)",
              color:      isMarketOpen ? "var(--up)"      : "var(--fg-subtle)",
              border:     isMarketOpen ? "1px solid rgba(22,163,74,0.2)" : "1px solid var(--glass-border)",
            }}
          >
            {isMarketOpen && (
              <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} />
            )}
            {isMarketOpen ? "LIVE" : "EOD"}
          </span>
          <span className="hidden sm:inline text-[11px]" style={{ color: "var(--fg-subtle)" }}>
            {live
              ? isMarketOpen
                ? "NSE/BSE · live"
                : "Markets closed"
              : "loading…"}
          </span>
        </button>

        {/* Ticker track */}
        <div className="relative flex-1 overflow-hidden h-full">
          <AnimatePresence initial={false}>
            {tickerOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{   opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex w-max animate-ticker items-center gap-8 py-2 pl-2">
                  {items.map((s, i) => {
                    const up = s.live_change_pct >= 0;
                    return (
                      <Link
                        href={`/stock/${s.nse_symbol}`}
                        key={i}
                        className="flex items-center gap-1.5 text-[11px] whitespace-nowrap transition-opacity hover:opacity-70"
                      >
                        <span className="font-bold" style={{ color: "var(--fg)" }}>
                          {s.nse_symbol}
                        </span>
                        <span style={{ color: "var(--fg-muted)" }}>{inr(s.live_close)}</span>
                        <span
                          className="font-semibold"
                          style={{ color: up ? "var(--up)" : "var(--down)" }}
                        >
                          {up ? "▲" : "▼"} {pct(s.live_change_pct)}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Toggle */}
        <button
          onClick={() => setTickerOpen(!tickerOpen)}
          className="grid h-full w-9 place-items-center shrink-0"
          aria-label={tickerOpen ? "Hide ticker" : "Show ticker"}
          style={{ color: "var(--fg-subtle)" }}
        >
          <motion.span
            animate={{ rotate: tickerOpen ? 180 : 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
          >
            <ChevronDown size={16} />
          </motion.span>
        </button>
      </div>
    </div>
  );
}
