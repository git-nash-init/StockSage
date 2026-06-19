"use client";

import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUI } from "@/components/layout/ui-context";
import { usePopularQuotes } from "@/lib/use-quotes";
import { inr, pct } from "@/lib/utils";

export function LiveTicker() {
  const { tickerOpen, setTickerOpen } = useUI();
  const { quotes, live } = usePopularQuotes();
  const items = [...quotes, ...quotes]; // duplicate for seamless loop

  return (
    <div
      className="shrink-0 border-b"
      style={{ background: "var(--topbar-bg)", borderColor: "var(--topbar-border)" }}
    >
      <div className="flex items-center">
        <button
          onClick={() => setTickerOpen(!tickerOpen)}
          className="flex h-9 items-center gap-2 px-3 text-xs font-bold"
          style={{ color: "var(--fg-muted)" }}
          aria-expanded={tickerOpen}
        >
          {(() => {
            const open = quotes.some((q) => !q.stale);
            return (
              <>
                <span
                  className="flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-extrabold tracking-wide"
                  style={{ background: "var(--up-soft)", color: "var(--up)" }}
                >
                  <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} />
                  {open ? "LIVE" : "EOD"}
                </span>
                <span className="hidden sm:inline" style={{ color: "var(--fg-subtle)" }}>
                  {live ? (open ? "NSE/BSE · live" : "Markets closed · last close") : "loading…"}
                </span>
              </>
            );
          })()}
        </button>

        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence initial={false}>
            {tickerOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex w-max animate-ticker items-center gap-6 py-2 pl-4">
                  {items.map((s, i) => {
                    const up = s.live_change_pct >= 0;
                    return (
                      <span key={i} className="flex items-center gap-2 text-xs whitespace-nowrap">
                        <span className="font-semibold" style={{ color: "var(--fg)" }}>
                          {s.nse_symbol}
                        </span>
                        <span style={{ color: "var(--fg-muted)" }}>{inr(s.live_close)}</span>
                        <span
                          className="font-medium"
                          style={{ color: up ? "var(--up)" : "var(--down)" }}
                        >
                          {up ? "▲" : "▼"} {pct(s.live_change_pct)}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => setTickerOpen(!tickerOpen)}
          className="grid h-9 w-9 place-items-center"
          aria-label={tickerOpen ? "Hide ticker" : "Show ticker"}
          style={{ color: "var(--fg-subtle)" }}
        >
          <ChevronDown
            size={18}
            className="transition-transform"
            style={{ transform: tickerOpen ? "rotate(180deg)" : "none" }}
          />
        </button>
      </div>
    </div>
  );
}
