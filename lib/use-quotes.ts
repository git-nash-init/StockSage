"use client";

import { useEffect, useState } from "react";
import type { StockQuote } from "@/lib/types";
import { POPULAR_STOCKS } from "@/lib/mock/stocks";

/**
 * Polls /api/stocks/popular for live NSE/BSE quotes (Yahoo Finance).
 * Falls back to mock data for first paint and on error so the UI never empties.
 */
export function usePopularQuotes(intervalMs = 30_000) {
  const [quotes, setQuotes] = useState<StockQuote[]>(POPULAR_STOCKS);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/stocks/popular");
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.results) && data.results.length) {
          setQuotes(data.results);
          setLive(true);
        }
      } catch {
        /* keep last/mock */
      }
    };
    load();
    const id = setInterval(load, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { quotes, live };
}
