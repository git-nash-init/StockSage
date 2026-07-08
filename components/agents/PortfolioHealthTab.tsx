"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { useUser } from "@/lib/use-user";

interface DbHolding { symbol: string; qty: number; avg_price: number }

export function PortfolioHealthTab() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [bullets, setBullets] = useState<string[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const scan = async () => {
    setLoading(true);
    setErr(null);
    setBullets(null);
    try {
      const pfRes = await fetch("/api/portfolio");
      const pf = await pfRes.json();
      const holdings: DbHolding[] = pf.holdings ?? [];
      if (!holdings.length) { setErr("No holdings yet — add some in Portfolio first."); return; }

      const quotes = await Promise.all(holdings.map((h) => fetch(`/api/quote/${h.symbol}`).then((r) => (r.ok ? r.json() : null))));
      const current = holdings.reduce((s, h, i) => s + (quotes[i]?.live_close ?? h.avg_price) * h.qty, 0);
      const payload = holdings.map((h, i) => {
        const ltp = quotes[i]?.live_close ?? h.avg_price;
        return {
          symbol: h.symbol, name: quotes[i]?.stock_name ?? h.symbol, qty: h.qty, avg: h.avg_price, ltp,
          pnl: Math.round((ltp - h.avg_price) * h.qty),
          weight: +(((ltp * h.qty) / current) * 100).toFixed(1),
        };
      });

      const res = await fetch("/api/portfolio-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdings: payload }),
      });
      if (res.ok) {
        const d = await res.json();
        setBullets(d.bullets?.length ? d.bullets : ["No review available right now."]);
      } else {
        setErr("Couldn't reach the AI service just now.");
      }
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Sign in and build a portfolio to scan its health.</p>
        <Link href="/login" className="mt-3 inline-block rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "var(--brand-gradient)" }}>Log in</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Scan your persisted holdings for concentration, valuation, and risk.</p>
        <button onClick={scan} disabled={loading} className="flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white disabled:opacity-60" style={{ background: "var(--brand-gradient)" }}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />} Scan portfolio
        </button>
      </div>
      {err && <p className="text-sm" style={{ color: "var(--down)" }}>{err}</p>}
      {bullets && (
        <ul className="space-y-1.5 border-t pt-3 text-sm" style={{ borderColor: "var(--glass-border)", color: "var(--fg-muted)" }}>
          {bullets.map((b, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--brand)" }}>•</span><span>{b}</span></li>)}
        </ul>
      )}
    </div>
  );
}
