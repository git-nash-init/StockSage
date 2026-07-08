"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, TrendingUp, TrendingDown } from "lucide-react";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";
import { inr, pct } from "@/lib/utils";

interface Hit { symbol: string; name: string; exchange?: string; live_close?: number; live_change_pct?: number }

export function StockSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [remoteHits, setRemoteHits] = useState<Hit[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Instant local matches from the popular-stock universe — no network round trip needed.
  const localHits: Hit[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return POPULAR_STOCKS
      .filter((s) => s.nse_symbol.toLowerCase().includes(q) || s.stock_name.toLowerCase().includes(q))
      .map((s) => ({ symbol: s.nse_symbol, name: s.stock_name, live_close: s.live_close, live_change_pct: s.live_change_pct }));
  }, [query]);

  // Debounced live search against Yahoo for anything not already covered locally.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setRemoteHits([]); return; }
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d) => setRemoteHits(d.results ?? []))
        .catch(() => setRemoteHits([]));
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => {
    const seen = new Set(localHits.map((h) => h.symbol));
    const merged = [...localHits, ...remoteHits.filter((h) => !seen.has(h.symbol))];
    return merged.slice(0, 8);
  }, [localHits, remoteHits]);

  useEffect(() => { setActiveIdx(0); }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setRemoteHits([]);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const go = (hit: Hit) => {
    router.push(`/stock/${hit.symbol}`);
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === "Enter" && results[activeIdx]) { e.preventDefault(); go(results[activeIdx]); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(2px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass w-full max-w-lg overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--glass-border)" }}>
              <Search size={17} style={{ color: "var(--fg-subtle)" }} />
              <input
                ref={inputRef}
                id="stock-search-input"
                name="stock-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search stocks by name or symbol…"
                className="flex-1 bg-transparent text-sm outline-none placeholder:opacity-50"
                style={{ color: "var(--fg)" }}
              />
              <button onClick={onClose} aria-label="Close search" className="grid h-6 w-6 place-items-center rounded-md" style={{ color: "var(--fg-faint)" }}>
                <X size={14} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {query.trim().length === 0 ? (
                <p className="px-3 py-6 text-center text-sm" style={{ color: "var(--fg-faint)" }}>
                  Try &quot;RELIANCE&quot;, &quot;TCS&quot;, or a company name…
                </p>
              ) : results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm" style={{ color: "var(--fg-faint)" }}>
                  No matches for &quot;{query}&quot;.
                </p>
              ) : (
                results.map((hit, i) => {
                  const up = (hit.live_change_pct ?? 0) >= 0;
                  const active = i === activeIdx;
                  return (
                    <button
                      key={hit.symbol}
                      onClick={() => go(hit)}
                      onMouseEnter={() => setActiveIdx(i)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                      style={{ background: active ? "var(--topbar-search-bg)" : "transparent" }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm" style={{ color: "var(--fg)" }}>{hit.symbol}</span>
                          {hit.exchange && <span className="text-[10px] font-semibold" style={{ color: "var(--fg-faint)" }}>{hit.exchange === "NSI" ? "NSE" : hit.exchange}</span>}
                        </div>
                        <div className="truncate text-xs" style={{ color: "var(--fg-faint)" }}>{hit.name}</div>
                      </div>
                      {hit.live_close != null && (
                        <div className="shrink-0 text-right">
                          <div className="font-mono text-sm" style={{ color: "var(--fg)" }}>{inr(hit.live_close)}</div>
                          <div className="flex items-center justify-end gap-1 text-[11px] font-bold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                            {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {pct(hit.live_change_pct ?? 0)}
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
