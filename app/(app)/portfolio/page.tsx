"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Upload, Sparkles } from "lucide-react";
import { SAMPLE_HOLDINGS } from "@/lib/mock/stocks";
import { inr, pct } from "@/lib/utils";
import type { Holding } from "@/lib/types";

const DONUT_COLORS = ["#02634d", "#04a37d", "#2bd09b", "#f59e0b", "#1b5f8c", "#e24a68"];

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>(SAMPLE_HOLDINGS);
  const [reviewBullets, setReviewBullets] = useState<string[] | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const stats = useMemo(() => {
    const invested = holdings.reduce((s, h) => s + h.avg * h.qty, 0);
    const current = holdings.reduce((s, h) => s + h.ltp * h.qty, 0);
    const pnl = current - invested;
    return { invested, current, pnl, pnlPct: (pnl / invested) * 100 };
  }, [holdings]);

  const onFile = async (file: File) => {
    const text = await file.text();
    const rows = text.trim().split(/\r?\n/).slice(1);
    const parsed: Holding[] = rows
      .map((r) => r.split(","))
      .filter((c) => c.length >= 4)
      .map((c) => ({
        symbol: c[0].trim().toUpperCase(),
        name: c[1]?.trim() || c[0].trim(),
        qty: Number(c[2]) || 0,
        avg: Number(c[3]) || 0,
        ltp: Number(c[4]) || Number(c[3]) || 0,
      }));
    if (parsed.length) setHoldings(parsed);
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
          Upload your holdings CSV and let Sage review it.
        </p>
      </div>

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Invested" value={inr(stats.invested, { decimals: 0 })} />
        <Stat label="Current" value={inr(stats.current, { decimals: 0 })} />
        <Stat
          label="P&L"
          value={`${stats.pnl >= 0 ? "+" : ""}${inr(stats.pnl, { decimals: 0 })}`}
          color={stats.pnl >= 0 ? "var(--up)" : "var(--down)"}
        />
        <Stat
          label="Return"
          value={pct(stats.pnlPct)}
          color={stats.pnlPct >= 0 ? "var(--up)" : "var(--down)"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Holdings table */}
        <div className="surface-card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
            <span className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
              Holdings
            </span>
            <label
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
              style={{ background: "var(--surface-2)", color: "var(--brand)" }}
            >
              <Upload size={14} /> Upload CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "var(--fg-faint)" }} className="text-left text-xs">
                  <th className="px-4 py-2 font-medium">Stock</th>
                  <th className="px-2 py-2 text-right font-medium">Qty</th>
                  <th className="px-2 py-2 text-right font-medium">Avg</th>
                  <th className="px-2 py-2 text-right font-medium">LTP</th>
                  <th className="px-4 py-2 text-right font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const pnl = (h.ltp - h.avg) * h.qty;
                  const up = pnl >= 0;
                  return (
                    <tr key={h.symbol} className="border-t" style={{ borderColor: "var(--border)" }}>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold" style={{ color: "var(--fg)" }}>
                          {h.symbol}
                        </div>
                        <div className="text-xs" style={{ color: "var(--fg-faint)" }}>
                          {h.name}
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg-muted)" }}>
                        {h.qty}
                      </td>
                      <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg-muted)" }}>
                        {inr(h.avg)}
                      </td>
                      <td className="px-2 py-2.5 text-right font-mono" style={{ color: "var(--fg)" }}>
                        {inr(h.ltp)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                        {up ? "+" : ""}
                        {inr(pnl, { decimals: 0 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Allocation donut */}
        <div className="surface-card p-4">
          <div className="mb-3 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
            Allocation
          </div>
          <Donut holdings={holdings} />
          <div className="mt-4 space-y-1.5">
            {holdings.map((h, i) => {
              const weight = ((h.ltp * h.qty) / stats.current) * 100;
              return (
                <div key={h.symbol} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <span className="flex-1" style={{ color: "var(--fg-muted)" }}>
                    {h.symbol}
                  </span>
                  <span className="font-mono" style={{ color: "var(--fg)" }}>
                    {weight.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI review */}
      <div className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
              <Sparkles size={16} style={{ color: "var(--brand)" }} /> AI Portfolio Review
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
              Sage checks concentration, valuation and momentum across your book.
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={runReview}
            disabled={reviewing}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            style={{ background: "var(--brand-gradient)" }}
          >
            {reviewing ? "Reviewing…" : "Review my portfolio"}
          </motion.button>
        </div>
        {(reviewing || reviewBullets) && (
          <motion.ul
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 space-y-1.5 border-t pt-4 text-sm"
            style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
          >
            {reviewing ? (
              <>
                <li className="skeleton h-4 w-3/4 rounded" />
                <li className="skeleton h-4 w-2/3 rounded" />
                <li className="skeleton h-4 w-4/5 rounded" />
              </>
            ) : (
              <>
                {reviewBullets!.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span style={{ color: "var(--brand)" }}>•</span>
                    <span>{b}</span>
                  </li>
                ))}
                <li className="text-[11px]" style={{ color: "var(--fg-faint)" }}>
                  Sage can make mistakes. Not investment advice.
                </li>
              </>
            )}
          </motion.ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="surface-card p-4">
      <div className="text-xs" style={{ color: "var(--fg-faint)" }}>
        {label}
      </div>
      <div className="mt-1 font-mono text-lg font-bold" style={{ color: color ?? "var(--fg-strong)" }}>
        {value}
      </div>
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
            <circle
              key={h.symbol}
              r={r}
              fill="none"
              stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth={16}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-acc * c}
            />
          );
          acc += frac;
          return seg;
        })}
      </g>
    </svg>
  );
}
