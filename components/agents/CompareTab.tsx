"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { StockAnalysis } from "@/lib/types";

const ROWS: { label: string; get: (a: StockAnalysis) => string }[] = [
  { label: "Price", get: (a) => `₹${a.price.toLocaleString("en-IN")}` },
  { label: "Change", get: (a) => `${a.changePct >= 0 ? "+" : ""}${a.changePct}%` },
  { label: "P/E", get: (a) => `${a.peStock || "—"}x` },
  { label: "P/B", get: (a) => a.fundamentals.pb },
  { label: "ROE", get: (a) => a.fundamentals.roe },
  { label: "ROCE", get: (a) => a.fundamentals.roce },
  { label: "Div yield", get: (a) => a.fundamentals.divYield },
  { label: "Market cap", get: (a) => a.fundamentals.marketCap },
  { label: "Signal", get: (a) => a.signal },
];

export function CompareTab() {
  const [symA, setSymA] = useState("");
  const [symB, setSymB] = useState("");
  const [loading, setLoading] = useState(false);
  const [a, setA] = useState<StockAnalysis | null>(null);
  const [b, setB] = useState<StockAnalysis | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const compare = async () => {
    if (!symA.trim() || !symB.trim()) return;
    setLoading(true);
    setErr(null);
    setA(null);
    setB(null);
    try {
      const [ra, rb] = await Promise.all([
        fetch(`/api/analyze/${symA.trim()}`),
        fetch(`/api/analyze/${symB.trim()}`),
      ]);
      if (!ra.ok || !rb.ok) { setErr("Couldn't find one of those tickers."); return; }
      setA(await ra.json());
      setB(await rb.json());
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input value={symA} onChange={(e) => setSymA(e.target.value)} placeholder="Ticker A — e.g. TCS" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }} />
        <input value={symB} onChange={(e) => setSymB(e.target.value)} placeholder="Ticker B — e.g. INFY" className="rounded-lg px-3 py-2 text-sm outline-none" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }} />
        <button onClick={compare} disabled={loading} className="rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" style={{ background: "var(--brand-gradient)" }}>
          {loading ? <Loader2 size={14} className="animate-spin" /> : "Compare"}
        </button>
      </div>

      {err && <p className="text-sm" style={{ color: "var(--down)" }}>{err}</p>}

      {a && b && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs" style={{ color: "var(--fg-faint)" }}>
                <th className="py-2 font-medium">Metric</th>
                <th className="py-2 text-right font-medium">{a.symbol}</th>
                <th className="py-2 text-right font-medium">{b.symbol}</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
                  <td className="py-2 font-semibold" style={{ color: "var(--fg)" }}>{r.label}</td>
                  <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.get(a)}</td>
                  <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.get(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
