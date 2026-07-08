"use client";

import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/lib/use-user";

/** Client hook backed by Supabase `watchlists` (Phase H persistence). */
export function useWatchlist() {
  const { user } = useUser();
  const [symbols, setSymbols] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    if (!user) {
      setSymbols([]);
      setLoaded(true);
      return;
    }
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((d) => setSymbols((d.items ?? []).map((i: { symbol: string }) => i.symbol)))
      .finally(() => setLoaded(true));
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const has = useCallback((symbol: string) => symbols.includes(symbol.toUpperCase()), [symbols]);

  const toggle = useCallback(
    async (symbol: string) => {
      const sym = symbol.toUpperCase();
      if (!user) return false; // caller should prompt sign-in
      if (has(sym)) {
        setSymbols((s) => s.filter((x) => x !== sym));
        await fetch(`/api/watchlist?symbol=${sym}`, { method: "DELETE" });
      } else {
        setSymbols((s) => [sym, ...s]);
        await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbol: sym }),
        });
      }
      return true;
    },
    [has, user],
  );

  return { symbols, loaded, has, toggle, signedIn: !!user };
}
