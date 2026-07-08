"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Upload, Sparkles, Plus, Trash2, Star, Briefcase, X } from "lucide-react";
import { SAMPLE_HOLDINGS } from "@/lib/mock/stocks";
import { useUser } from "@/lib/use-user";
import { useWatchlist } from "@/lib/use-watchlist";
import { inr, pct } from "@/lib/utils";
import type { Holding, StockQuote } from "@/lib/types";

const DONUT_COLORS = ["#02634d", "#04a37d", "#2bd09b", "#f59e0b", "#1b5f8c", "#e24a68"];

interface DbHolding { id: string; symbol: string; qty: number; avg_price: number }

export default function PortfolioPage() {
  const { user } = useUser();
  const [tab, setTab] = useState<"holdings" | "watchlist">("holdings");
  const [holdings, setHoldings] = useState<Holding[]>(SAMPLE_HOLDINGS);
  const [dbHoldings, setDbHoldings] = useState<DbHolding[] | null>(null);
  const [reviewBullets, setReviewBullets] = useState<string[] | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  // Load persisted holdings for signed-in users (LTP still comes from live quotes).
  useEffect(() => {
    if (!user) { setDbHoldings(null); return; }
    fetch("/api/portfolio")
      .then((r) => r.json())
      .then((d) => { if (d.authenticated) setDbHoldings(d.holdings); });
  }, [user]);

  // Resolve live LTP for DB-backed holdings.
  useEffect(() => {
    if (!dbHoldings) return;
    if (dbHoldings.length === 0) { setHoldings([]); return; }
    Promise.all(
      dbHoldings.map((h) =>
        fetch(`/api/quote/${h.symbol}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ),
    ).then((quotes) => {
      setHoldings(
        dbHoldings.map((h, i) => ({
          symbol: h.symbol,
          name: quotes[i]?.stock_name ?? h.symbol,
          qty: Number(h.qty),
          avg: Number(h.avg_price),
          ltp: quotes[i]?.live_close ?? Number(h.avg_price),
        })),
      );
    });
  }, [dbHoldings]);

  const stats = useMemo(() => {
    const invested = holdings.reduce((s, h) => s + h.avg * h.qty, 0);
    const current = holdings.reduce((s, h) => s + h.ltp * h.qty, 0);
    const pnl = current - invested;
    return { invested, current, pnl, pnlPct: invested ? (pnl / invested) * 100 : 0 };
  }, [holdings]);

  const addHolding = async (symbol: string, qty: number, avgPrice: number) => {
    if (!user) {
      setHoldings((h) => [...h, { symbol: symbol.toUpperCase(), name: symbol.toUpperCase(), qty, avg: avgPrice, ltp: avgPrice }]);
      return;
    }
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol, qty, avgPrice }),
    });
    if (res.ok) {
      const { holding } = await res.json();
      setDbHoldings((h) => [...(h ?? []), holding]);
    }
  };

  const removeHolding = async (symbol: string) => {
    if (!user) {
      setHoldings((h) => h.filter((x) => x.symbol !== symbol));
      return;
    }
    const row = dbHoldings?.find((h) => h.symbol === symbol);
    if (!row) return;
    setDbHoldings((h) => (h ?? []).filter((x) => x.id !== row.id));
    await fetch(`/api/portfolio?id=${row.id}`, { method: "DELETE" });
  };

  const onFile = async (file: File) => {
    const text = await file.text();
    const rows = text.trim().split(/\r?\n/).slice(1);
    const parsed = rows
      .map((r) => r.split(","))
      .filter((c) => c.length >= 4)
      .map((c) => ({
        symbol: c[0].trim().toUpperCase(),
        qty: Number(c[2]) || 0,
        avg: Number(c[3]) || 0,
      }));
    if (!parsed.length) return;
    if (!user) {
      setHoldings(
        parsed.map((p) => ({ symbol: p.symbol, name: p.symbol, qty: p.qty, avg: p.avg, ltp: p.avg })),
      );
      return;
    }
    for (const p of parsed) await addHolding(p.symbol, p.qty, p.avg);
  };

  const runReview = async () => {
    setReviewing(true);
    setReviewBullets(null);
    try {
      const payload = holdings.map((h) => ({
        ...h,
        pnl: Math.round((h.ltp - h.avg) * h.qty),
        weight: +(((h.ltp * h.qty) / stats.current) * 100).toFixed(1),
      }));
      const res = await fetch("/api/portfolio-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdings: payload }),
      });
      if (res.ok) {
        const data = await res.json();
        setReviewBullets(Array.isArray(data.bullets) && data.bullets.length ? data.bullets : ["No review available right now."]);
      } else {
        setReviewBullets(["I couldn't reach the AI service just now. Please try again."]);
      }
    } catch {
      setReviewBullets(["I couldn't reach the AI service just now. Please try again."]);
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Portfolio
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          {user ? "Synced to your account." : "Upload your holdings CSV and let Sage review it."}
        </p>
      </div>

      {/* Tabs */}
      <div className="inline-flex gap-1 rounded-xl p-1" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
        <TabBtn active={tab === "holdings"} onClick={() => setTab("holdings")} icon={<Briefcase size={14} />} label="Holdings" />
        <TabBtn active={tab === "watchlist"} onClick={() => setTab("watchlist")} icon={<Star size={14} />} label="Watchlist" />
      </div>

      {tab === "holdings" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="Invested" value={inr(stats.invested, { decimals: 0 })} />
            <Stat label="Current" value={inr(stats.current, { decimals: 0 })} />
            <Stat label="P&L" value={`${stats.pnl >= 0 ? "+" : ""}${inr(stats.pnl, { decimals: 0 })}`} color={stats.pnl >= 0 ? "var(--up)" : "var(--down)"} />
            <Stat label="Return" value={pct(stats.pnlPct)} color={stats.pnlPct >= 0 ? "var(--up)" : "var(--down)"} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="surface-card overflow-hidden lg:col-span-2">
              <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--glass-border)" }}>
                <span className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Holdings</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                    style={{ background: "var(--topbar-search-bg)", color: "var(--brand)" }}
                  >
                    <Plus size={14} /> Add
                  </button>
                  <label
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                    style={{ background: "var(--topbar-search-bg)", color: "var(--brand)" }}
                  >
                    <Upload size={14} /> Upload CSV
                    <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
                  </label>
                </div>
              </div>

              {showAdd && <AddHoldingForm onAdd={addHolding} onClose={() => setShowAdd(false)} />}

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: "var(--fg-faint)" }} className="text-left text-xs">
                      <th className="px-4 py-2 font-medium">Stock</th>
                      <th className="px-2 py-2 text-right font-medium">Qty</th>
                      <th className="px-2 py-2 text-right font-medium">Avg</th>
                      <th className="px-2 py-2 text-right font-medium">LTP</th>
                      <th className="px-4 py-2 text-right font-medium">P&L</th>
                      <th className="px-2 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h) => {
                      const pnl = (h.ltp - h.avg) * h.qty;
                      const up = pnl >= 0;
                      return (
                        <tr key={h.symbol} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
                          <td className="px-4 py-2.5">
                            <Link href={`/stock/${h.symbol}`} className="font-semibold hover:underline" style={{ color: "var(--fg)" }}>{h.symbol}</Link>
                            <div className="text-xs" style={{ color: "var(--fg-faint)" }}>{h.name}</div>
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{h.qty}</td>
                          <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{inr(h.avg)}</td>
                          <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg)" }}>{inr(h.ltp)}</td>
                          <td className="px-4 py-2.5 text-right font-mono font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                            {up ? "+" : ""}{inr(pnl, { decimals: 0 })}
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            <button onClick={() => removeHolding(h.symbol)} aria-label={`Remove ${h.symbol}`} className="rounded-md p-1 transition-colors hover:[background:var(--down-soft)]" style={{ color: "var(--fg-faint)" }}>
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {holdings.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-sm" style={{ color: "var(--fg-faint)" }}>No holdings yet — add one above.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="surface-card p-4">
              <div className="mb-3 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Allocation</div>
              <Donut holdings={holdings} />
              <div className="mt-4 space-y-1.5">
                {holdings.map((h, i) => {
                  const weight = stats.current ? ((h.ltp * h.qty) / stats.current) * 100 : 0;
                  return (
                    <div key={h.symbol} className="flex items-center gap-2 text-xs">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                      <span className="flex-1" style={{ color: "var(--fg-muted)" }}>{h.symbol}</span>
                      <span className="font-mono" style={{ color: "var(--fg)" }}>{weight.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="surface-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
                  <Sparkles size={16} style={{ color: "var(--brand)" }} /> AI Portfolio Review
                </div>
                <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>Sage checks concentration, valuation and momentum across your book.</p>
              </div>
              <motion.button whileTap={{ scale: 0.95 }} onClick={runReview} disabled={reviewing || !holdings.length} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: "var(--brand-gradient)" }}>
                {reviewing ? "Reviewing…" : "Review my portfolio"}
              </motion.button>
            </div>
            {(reviewing || reviewBullets) && (
              <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-1.5 border-t pt-4 text-sm" style={{ borderColor: "var(--glass-border)", color: "var(--fg-muted)" }}>
                {reviewing ? (
                  <>
                    <li className="skeleton h-4 w-3/4 rounded" />
                    <li className="skeleton h-4 w-2/3 rounded" />
                    <li className="skeleton h-4 w-4/5 rounded" />
                  </>
                ) : (
                  <>
                    {reviewBullets!.map((b, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--brand)" }}>•</span><span>{b}</span></li>)}
                    <li className="text-[11px]" style={{ color: "var(--fg-faint)" }}>Sage can make mistakes. Not investment advice.</li>
                  </>
                )}
              </motion.ul>
            )}
          </div>
        </>
      ) : (
        <WatchlistTab />
      )}
    </div>
  );
}

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors"
      style={{ background: active ? "var(--brand-gradient)" : "transparent", color: active ? "#fff" : "var(--fg-muted)" }}
    >
      {icon} {label}
    </button>
  );
}

function AddHoldingForm({ onAdd, onClose }: { onAdd: (symbol: string, qty: number, avg: number) => void; onClose: () => void }) {
  const [symbol, setSymbol] = useState("");
  const [qty, setQty] = useState("");
  const [avg, setAvg] = useState("");

  const submit = () => {
    if (!symbol.trim() || !qty || !avg) return;
    onAdd(symbol.trim(), Number(qty), Number(avg));
    setSymbol(""); setQty(""); setAvg("");
    onClose();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3" style={{ borderColor: "var(--glass-border)", background: "var(--topbar-search-bg)" }}>
      <input value={symbol} onChange={(e) => setSymbol(e.target.value.toUpperCase())} placeholder="Symbol" className="w-24 rounded-lg px-2 py-1.5 text-xs outline-none" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }} />
      <input value={qty} onChange={(e) => setQty(e.target.value)} type="number" placeholder="Qty" className="w-20 rounded-lg px-2 py-1.5 text-xs outline-none" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }} />
      <input value={avg} onChange={(e) => setAvg(e.target.value)} type="number" placeholder="Avg price" className="w-24 rounded-lg px-2 py-1.5 text-xs outline-none" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }} />
      <button onClick={submit} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: "var(--brand-gradient)" }}>Add</button>
      <button onClick={onClose} aria-label="Cancel" className="rounded-lg p-1.5" style={{ color: "var(--fg-faint)" }}><X size={14} /></button>
    </div>
  );
}

function WatchlistTab() {
  const { user } = useUser();
  const wl = useWatchlist();
  const [quotes, setQuotes] = useState<Record<string, StockQuote | null>>({});
  const [addSymbol, setAddSymbol] = useState("");

  useEffect(() => {
    wl.symbols.forEach((s) => {
      if (quotes[s] !== undefined) return;
      fetch(`/api/quote/${s}`).then((r) => (r.ok ? r.json() : null)).then((q) => setQuotes((old) => ({ ...old, [s]: q }))).catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wl.symbols]);

  if (!user) {
    return (
      <div className="surface-card p-8 text-center">
        <p style={{ color: "var(--fg-muted)" }}>Sign in to build a persistent watchlist.</p>
        <Link href="/login" className="mt-3 inline-block rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "var(--brand-gradient)" }}>Log in</Link>
      </div>
    );
  }

  return (
    <div className="surface-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <input
          value={addSymbol}
          onChange={(e) => setAddSymbol(e.target.value.toUpperCase())}
          onKeyDown={(e) => { if (e.key === "Enter" && addSymbol.trim()) { wl.toggle(addSymbol.trim()); setAddSymbol(""); } }}
          placeholder="Search a stock to track (symbol)…"
          className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
          style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }}
        />
      </div>
      {wl.loaded && wl.symbols.length === 0 ? (
        <p className="px-2 py-8 text-center text-sm" style={{ color: "var(--fg-faint)" }}>Watchlist is empty — add a symbol above or star a stock on its page.</p>
      ) : (
        <div className="divide-y" style={{ borderColor: "var(--glass-border)" }}>
          {wl.symbols.map((s) => {
            const q = quotes[s];
            const up = (q?.live_change_pct ?? 0) >= 0;
            return (
              <div key={s} className="flex items-center justify-between gap-2 py-2.5">
                <Link href={`/stock/${s}`} className="min-w-0">
                  <div className="font-semibold" style={{ color: "var(--fg)" }}>{s}</div>
                  <div className="truncate text-xs" style={{ color: "var(--fg-faint)" }}>{q?.stock_name ?? "Loading…"}</div>
                </Link>
                <div className="flex items-center gap-3">
                  {q && (
                    <div className="text-right">
                      <div className="font-mono text-sm" style={{ color: "var(--fg)" }}>{inr(q.live_close)}</div>
                      <div className="text-[11px] font-bold" style={{ color: up ? "var(--up)" : "var(--down)" }}>{pct(q.live_change_pct)}</div>
                    </div>
                  )}
                  <button onClick={() => wl.toggle(s)} aria-label={`Remove ${s}`} className="rounded-md p-1.5 transition-colors hover:[background:var(--down-soft)]" style={{ color: "var(--fg-faint)" }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="surface-card p-4">
      <div className="text-xs" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className="mt-1 font-mono text-lg font-bold" style={{ color: color ?? "var(--fg-strong)" }}>{value}</div>
    </div>
  );
}

function Donut({ holdings }: { holdings: Holding[] }) {
  const total = holdings.reduce((s, h) => s + h.ltp * h.qty, 0) || 1;
  let acc = 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" className="mx-auto h-40 w-40">
      <g transform="translate(70 70) rotate(-90)">
        {holdings.map((h, i) => {
          const frac = (h.ltp * h.qty) / total;
          const dash = frac * c;
          const seg = (
            <circle key={h.symbol} r={r} fill="none" stroke={DONUT_COLORS[i % DONUT_COLORS.length]} strokeWidth={16} strokeDasharray={`${dash} ${c - dash}`} strokeDashoffset={-acc * c} />
          );
          acc += frac;
          return seg;
        })}
      </g>
    </svg>
  );
}
