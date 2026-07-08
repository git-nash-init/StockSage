"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Star, Share2, LineChart, ChevronRight, TrendingUp, TrendingDown,
  Scale, ArrowUp, Check, X, Minus,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useWatchlist } from "@/lib/use-watchlist";
import { inr, pct, clamp, cn } from "@/lib/utils";
import type { StockDetail, FinancialsTable as FT, ChecklistItem } from "@/lib/types";

const inGroup = (n: number) => n.toLocaleString("en-IN");

export default function StockDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = String(params.ticker || "RELIANCE").toUpperCase();
  const [d, setD] = useState<StockDetail | null>(null);
  const [err, setErr] = useState(false);
  const watchlist = useWatchlist();
  const watching = watchlist.has(ticker);

  useEffect(() => {
    setD(null);
    setErr(false);
    fetch(`/api/stock/${ticker}/detail`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setD)
      .catch(() => setErr(true));
  }, [ticker]);

  if (err) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p style={{ color: "var(--fg-muted)" }}>Couldn&apos;t load {ticker}. Please try again.</p>
      </div>
    );
  }

  if (!d) return <DetailSkeleton ticker={ticker} />;

  const a = d.analysis;
  const up = a.changePct >= 0;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs" style={{ color: "var(--fg-faint)" }}>
        <Link href="/dashboard" className="hover:underline">Markets</Link>
        <ChevronRight size={12} />
        <Link href="/deep-dive" className="hover:underline">Stocks</Link>
        <ChevronRight size={12} />
        <span style={{ color: "var(--fg-muted)" }}>{a.symbol}</span>
      </nav>

      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="liquid-glass overflow-hidden"
      >
        <div
          className="relative px-5 pt-5 pb-4"
          style={{
            background: up
              ? "linear-gradient(135deg, rgba(22,163,74,0.10) 0%, transparent 55%)"
              : "linear-gradient(135deg, rgba(220,38,38,0.08) 0%, transparent 55%)",
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full blur-3xl opacity-20"
            style={{ background: up ? "var(--up)" : "var(--down)" }}
          />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <span
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-extrabold"
                style={{ background: "color-mix(in srgb, var(--brand) 16%, var(--glass-bg))", color: "var(--brand)", border: "1px solid var(--glass-border)" }}
              >
                {a.name.charAt(0)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
                    {a.name}
                  </h1>
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold" style={{ background: "var(--topbar-search-bg)", color: "var(--brand)", border: "1px solid var(--glass-border)" }}>
                    NSE · {a.symbol}
                  </span>
                  {a.live && (
                    <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: "var(--up)" }}>
                      <span className="live-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--up)" }} /> LIVE
                    </span>
                  )}
                </div>
                <Link
                  href={`/deep-dive/${a.symbol}`}
                  className="mt-0.5 inline-block text-[12px] hover:underline"
                  style={{ color: "var(--fg-subtle)" }}
                >
                  {d.industry} · {d.sector}
                </Link>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => (watchlist.signedIn ? watchlist.toggle(ticker) : router.push("/login"))}
                  aria-label="Add to watchlist"
                  title={watchlist.signedIn ? undefined : "Sign in to save stocks to your watchlist"}
                  className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:[background:var(--topbar-search-bg)]"
                  style={{ color: watching ? "var(--warning)" : "var(--fg-subtle)" }}
                >
                  <Star size={16} fill={watching ? "var(--warning)" : "none"} />
                </button>
                <button aria-label="Share" className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:[background:var(--topbar-search-bg)]" style={{ color: "var(--fg-subtle)" }}>
                  <Share2 size={15} />
                </button>
              </div>
              <div className="font-mono text-2xl font-extrabold" style={{ color: "var(--fg-strong)" }}>{inr(a.price)}</div>
              <div className="flex items-center gap-1 text-sm font-bold" style={{ color: up ? "var(--up)" : "var(--down)" }}>
                {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {inr(Math.abs(a.change))} ({pct(a.changePct)})
              </div>
            </div>
          </div>
        </div>

        {/* Key metrics strip */}
        <div className="grid grid-cols-2 gap-px sm:grid-cols-4 lg:grid-cols-7" style={{ background: "var(--glass-border)" }}>
          <Metric label="Market Cap" value={a.fundamentals.marketCap} />
          <Metric label="P/E" value={`${a.peStock || "—"}x`} />
          <Metric label="P/B" value={a.fundamentals.pb} />
          <Metric label="ROE" value={a.fundamentals.roe} />
          <Metric label="ROCE" value={a.fundamentals.roce} />
          <Metric label="Div Yield" value={a.fundamentals.divYield} />
          <Metric label="52W Range" value={a.fundamentals.range52w} small />
        </div>

        {/* 52w slider + advanced chart */}
        <div className="px-5 py-4">
          <Range52 low={a.low52} high={a.high52} price={a.price} fromLow={a.pctFromLow} fromHigh={a.pctFromHigh} />
          <Link
            href={`/chart/${a.symbol}`}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors hover:[background:var(--topbar-search-bg)]"
            style={{ color: "var(--brand)", border: "1px solid var(--glass-border)" }}
          >
            <LineChart size={14} /> Open advanced chart
          </Link>
        </div>
      </motion.div>

      {/* Mini chart + Score */}
      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.4, ease: "easeOut" }}
          className="surface-card p-3 lg:col-span-2"
        >
          <MiniChart symbol={a.symbol} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.4, ease: "easeOut" }}
          className="surface-card p-4"
        >
          <ScoreBlock score={d.score} />
        </motion.div>
      </div>

      {/* Scorecard badges */}
      <Section title="Scorecard" subtitle="Factual technical classifications — research signals, not advice.">
        <div className="flex flex-wrap gap-2">
          <Badge label="MINERVINI" value={`${d.scorecard.minervini}/8`} tone={d.scorecard.minervini >= 5 ? "up" : d.scorecard.minervini >= 3 ? "neutral" : "down"} />
          <Badge label="RS RANK" value={`${d.scorecard.rsRank}`} tone={d.scorecard.rsRank >= 70 ? "up" : d.scorecard.rsRank >= 40 ? "neutral" : "down"} />
          <Badge label="RSI REGIME" value={d.scorecard.rsiRegime} tone={d.scorecard.rsiRegime === "Bull" ? "up" : d.scorecard.rsiRegime === "Bear" ? "down" : "neutral"} />
          <Badge label="TREND ADX" value={`${d.scorecard.trendAdx}`} tone={d.scorecard.trendAdx >= 25 ? "up" : "neutral"} />
          <Badge label="CAN SLIM" value={`${d.scorecard.canSlim}/4`} tone={d.scorecard.canSlim >= 3 ? "up" : d.scorecard.canSlim >= 2 ? "neutral" : "down"} />
          <Badge label="SUPERTREND" value={d.scorecard.supertrend} tone={d.scorecard.supertrend === "Up" ? "up" : "down"} />
          <Badge label="VOLUME FLOW" value={d.scorecard.volumeFlow} tone={d.scorecard.volumeFlow === "Up" ? "up" : "down"} />
        </div>
      </Section>

      {/* Investment checklist */}
      <Section title="Investment Checklist" subtitle="Quick assessment across eight dimensions.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {d.checklist.map((c) => <ChecklistCard key={c.key} item={c} />)}
        </div>
      </Section>

      {/* Similar stocks */}
      {d.similar.length > 0 && (
        <Section title={`Similar ${d.industry} stocks`}>
          <div className="flex flex-wrap gap-2">
            {d.similar.map((s) => (
              <Link
                key={s.symbol}
                href={`/stock/${s.symbol}`}
                className="rounded-full px-3 py-1.5 text-xs font-semibold transition-colors hover:[background:var(--topbar-search-bg)]"
                style={{ border: "1px solid var(--glass-border)", color: "var(--fg)" }}
              >
                {s.symbol}
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* Tabs */}
      <DetailTabs d={d} />

      {/* Committee CTA */}
      <motion.div
        initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
        className="liquid-glass overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: "var(--brand-gradient)" }}>
              <Scale size={18} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Run the AI Investment Committee</div>
              <div className="text-[12px]" style={{ color: "var(--fg-muted)" }}>Five AI personas debate {a.name}, then return a verdict.</div>
            </div>
          </div>
          <button
            onClick={() => router.push(`/agents?symbol=${a.symbol}`)}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
            style={{ background: "var(--brand-gradient)" }}
          >
            Convene for {a.symbol}
          </button>
        </div>
      </motion.div>

      <p className="text-center text-[11px]" style={{ color: "var(--fg-faint)" }}>
        Figures shown are illustrative model estimates. Sage can make mistakes. Not investment advice.
      </p>

      {/* Sticky ask bar */}
      <div className="sticky bottom-3 z-20">
        <button
          onClick={() => router.push(`/?q=${encodeURIComponent("Quick take on " + a.name)}`)}
          className="liquid-glass flex w-full items-center gap-3 px-4 py-3 text-left text-sm shadow-xl"
          style={{ color: "var(--fg-subtle)" }}
        >
          <span className="flex-1 truncate">Ask Sage about {a.name}…</span>
          <span className="grid h-8 w-8 place-items-center rounded-xl text-white" style={{ background: "var(--brand-gradient)" }}>
            <ArrowUp size={16} strokeWidth={2.5} />
          </span>
        </button>
      </div>
    </div>
  );
}

/* ---------------- sub-components ---------------- */

function Metric({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="px-3 py-2.5" style={{ background: "var(--glass-bg)" }}>
      <div className="text-[10px] font-semibold tracking-wide" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className={cn("mt-0.5 font-mono font-bold", small ? "text-[11px]" : "text-sm")} style={{ color: "var(--fg)" }}>{value}</div>
    </div>
  );
}

function Range52({ low, high, price, fromLow, fromHigh }: { low: number; high: number; price: number; fromLow: number; fromHigh: number }) {
  const pos = clamp(((price - low) / (high - low || 1)) * 100, 0, 100);
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-bold tracking-wide mb-2" style={{ color: "var(--fg-subtle)" }}>
        <span>52-WEEK RANGE</span>
        <span>
          <span style={{ color: "var(--up)" }}>{pct(fromLow, 0)} from low</span>
          <span className="mx-1 opacity-40">·</span>
          <span style={{ color: "var(--down)" }}>{fromHigh}% from high</span>
        </span>
      </div>
      <div className="relative h-2 rounded-full" style={{ background: "linear-gradient(90deg,#f87171,#fbbf24,#4ade80)" }}>
        <span className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 shadow-md" style={{ left: `calc(${pos}% - 8px)`, background: "var(--glass-bg)", borderColor: "var(--fg-strong)" }} />
      </div>
      <div className="mt-1.5 flex justify-between text-xs" style={{ color: "var(--fg-muted)" }}>
        <span className="font-mono">{inr(low, { decimals: 0 })}</span>
        <span className="font-mono">{inr(high, { decimals: 0 })}</span>
      </div>
    </div>
  );
}

function ScoreBlock({ score }: { score: StockDetail["score"] }) {
  const labelColor = score.label === "STRONG" ? "var(--up)" : score.label === "MODERATE" ? "var(--warning)" : "var(--down)";
  const dims = [
    { k: "Valuation", v: score.valuation },
    { k: "Quality", v: score.quality },
    { k: "Fundamental", v: score.fundamental },
    { k: "Growth", v: score.growth },
  ];
  return (
    <div>
      <div className="mb-3 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>StockSage Score</div>
      <div className="flex items-center gap-4">
        <Gauge value={score.overall} color={labelColor} />
        <div>
          <div className="text-3xl font-extrabold" style={{ color: "var(--fg-strong)" }}>
            {score.overall}<span className="text-base" style={{ color: "var(--fg-faint)" }}>/10</span>
          </div>
          <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: `color-mix(in srgb, ${labelColor} 16%, transparent)`, color: labelColor }}>
            {score.label}
          </span>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {dims.map((dm) => (
          <div key={dm.k}>
            <div className="mb-1 flex justify-between text-[11px]" style={{ color: "var(--fg-subtle)" }}>
              <span>{dm.k}</span>
              <span className="font-mono font-semibold" style={{ color: "var(--fg)" }}>{dm.v}/10</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
              <div className="h-full rounded-full" style={{ width: `${dm.v * 10}%`, background: "var(--brand-gradient-r)" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Gauge({ value, color }: { value: number; color: string }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const frac = clamp(value / 10, 0, 1);
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0">
      <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border)" strokeWidth="7" />
      <circle
        cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={`${frac * c} ${c}`} transform="rotate(-90 40 40)"
      />
    </svg>
  );
}

function Badge({ label, value, tone }: { label: string; value: string; tone: "up" | "down" | "neutral" }) {
  const col = tone === "up" ? "var(--up)" : tone === "down" ? "var(--down)" : "var(--fg-muted)";
  const bg = tone === "up" ? "var(--up-soft)" : tone === "down" ? "var(--down-soft)" : "var(--topbar-search-bg)";
  return (
    <span className="rounded-xl px-3 py-1.5" style={{ background: bg, border: `1px solid color-mix(in srgb, ${col} 22%, transparent)` }}>
      <span className="block text-[9px] font-bold tracking-wide" style={{ color: "var(--fg-faint)" }}>{label}</span>
      <span className="block text-sm font-bold" style={{ color: col }}>{value}</span>
    </span>
  );
}

function ChecklistCard({ item }: { item: ChecklistItem }) {
  const col = item.status === "good" ? "var(--up)" : item.status === "bad" ? "var(--down)" : "var(--hold)";
  const Icon = item.status === "good" ? Check : item.status === "bad" ? X : Minus;
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-wide" style={{ color: "var(--fg-faint)" }}>{item.label.toUpperCase()}</span>
        <span className="grid h-5 w-5 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${col} 18%, transparent)`, color: col }}>
          <Icon size={12} strokeWidth={3} />
        </span>
      </div>
      <div className="mt-1.5 text-sm font-bold" style={{ color: col }}>{item.verdict}</div>
      <div className="mt-0.5 text-[11px]" style={{ color: "var(--fg-faint)" }}>{item.detail}</div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }}
      className="surface-card p-4"
    >
      <div className="mb-3">
        <h2 className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>{title}</h2>
        {subtitle && <p className="text-[11px]" style={{ color: "var(--fg-faint)" }}>{subtitle}</p>}
      </div>
      {children}
    </motion.section>
  );
}

const FIN_TABS = ["Quarterly", "P&L", "Balance Sheet", "Cash Flow", "Ratios"] as const;
const TOP_TABS = ["Overview", "Technicals", "Peers", "Financials", "Shareholdings", "FAQ"] as const;

function DetailTabs({ d }: { d: StockDetail }) {
  const [tab, setTab] = useState<(typeof TOP_TABS)[number]>("Overview");
  return (
    <div className="surface-card overflow-hidden">
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b p-2" style={{ borderColor: "var(--glass-border)" }}>
        {TOP_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="relative shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{ color: tab === t ? "#fff" : "var(--fg-subtle)" }}
          >
            {tab === t && (
              <motion.span layoutId="detail-tab" className="absolute inset-0 -z-10 rounded-lg" style={{ background: "var(--brand-gradient)" }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />
            )}
            {t}
          </button>
        ))}
      </div>
      <div className="p-4">
        {tab === "Overview" && <OverviewTab d={d} />}
        {tab === "Technicals" && <TechnicalsTab d={d} />}
        {tab === "Peers" && <PeersTab d={d} />}
        {tab === "Financials" && <FinancialsTab d={d} />}
        {tab === "Shareholdings" && <ShareholdingTab d={d} />}
        {tab === "FAQ" && <FaqTab d={d} />}
      </div>
    </div>
  );
}

function OverviewTab({ d }: { d: StockDetail }) {
  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{d.about}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl p-3" style={{ background: "var(--up-soft)", border: "1px solid color-mix(in srgb, var(--up) 20%, transparent)" }}>
          <div className="mb-2 text-xs font-bold" style={{ color: "var(--up)" }}>Strengths</div>
          <ul className="space-y-1.5 text-[13px]" style={{ color: "var(--fg-muted)" }}>
            {d.strengths.map((s, i) => <li key={i} className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0" style={{ color: "var(--up)" }} /><span>{s}</span></li>)}
          </ul>
        </div>
        <div className="rounded-xl p-3" style={{ background: "var(--down-soft)", border: "1px solid color-mix(in srgb, var(--down) 20%, transparent)" }}>
          <div className="mb-2 text-xs font-bold" style={{ color: "var(--down)" }}>Weaknesses</div>
          <ul className="space-y-1.5 text-[13px]" style={{ color: "var(--fg-muted)" }}>
            {d.weaknesses.map((s, i) => <li key={i} className="flex gap-2"><X size={13} className="mt-0.5 shrink-0" style={{ color: "var(--down)" }} /><span>{s}</span></li>)}
          </ul>
        </div>
      </div>
      <div>
        <div className="mb-2 text-xs font-bold" style={{ color: "var(--fg-strong)" }}>Compounded Growth Rates</div>
        <CompoundedTable d={d} />
      </div>
      <ReturnsRow d={d} />
    </div>
  );
}

function CompoundedTable({ d }: { d: StockDetail }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px]" style={{ color: "var(--fg-faint)" }}>
            <th className="py-2 font-medium">Metric</th>
            <th className="py-2 text-right font-medium">1Y</th>
            <th className="py-2 text-right font-medium">3Y</th>
            <th className="py-2 text-right font-medium">5Y</th>
            <th className="py-2 text-right font-medium">10Y</th>
          </tr>
        </thead>
        <tbody>
          {d.compounded.map((r) => (
            <tr key={r.metric} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
              <td className="py-2 font-semibold" style={{ color: "var(--fg)" }}>{r.metric}</td>
              {[r.y1, r.y3, r.y5, r.y10].map((v, i) => (
                <td key={i} className="py-2 text-right font-mono" style={{ color: v >= 0 ? "var(--up)" : "var(--down)" }}>{pct(v, 1)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReturnsRow({ d }: { d: StockDetail }) {
  return (
    <div className="grid grid-cols-7 gap-1 rounded-xl px-2 py-3" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
      {d.analysis.returns.map((r) => (
        <div key={r.label} className="text-center">
          <div className="text-[10px] font-semibold" style={{ color: "var(--fg-faint)" }}>{r.label}</div>
          <div className="mt-0.5 text-xs font-bold" style={{ color: r.pct >= 0 ? "var(--up)" : "var(--down)" }}>{pct(r.pct, 1)}</div>
        </div>
      ))}
    </div>
  );
}

function TechnicalsTab({ d }: { d: StockDetail }) {
  const sc = d.scorecard;
  const rows = [
    ["Minervini score", `${sc.minervini} / 8`],
    ["RS Rank", `${sc.rsRank} / 100`],
    ["RSI regime", sc.rsiRegime],
    ["Trend (ADX)", `${sc.trendAdx}`],
    ["CAN SLIM", `${sc.canSlim} / 4`],
    ["Supertrend", sc.supertrend],
    ["Volume flow", sc.volumeFlow],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {d.analysis.techChips.map((c) => (
          <span key={c.label} className="rounded-full px-3 py-1 text-xs font-semibold" style={{
            background: c.tone === "up" ? "var(--up-soft)" : c.tone === "down" ? "var(--down-soft)" : c.tone === "warning" ? "color-mix(in srgb, var(--warning) 15%, transparent)" : "var(--topbar-search-bg)",
            color: c.tone === "up" ? "var(--up)" : c.tone === "down" ? "var(--down)" : c.tone === "warning" ? "var(--warning)" : "var(--fg-muted)",
          }}>{c.label}</span>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between border-b py-1.5 text-sm" style={{ borderColor: "var(--glass-border)" }}>
            <span style={{ color: "var(--fg-subtle)" }}>{k}</span>
            <span className="font-mono font-semibold" style={{ color: "var(--fg)" }}>{v}</span>
          </div>
        ))}
      </div>
      <ReturnsRow d={d} />
    </div>
  );
}

function PeersTab({ d }: { d: StockDetail }) {
  if (!d.similar.length) return <p className="text-sm" style={{ color: "var(--fg-muted)" }}>No close peers found.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px]" style={{ color: "var(--fg-faint)" }}>
            <th className="py-2 font-medium">Company</th>
            <th className="py-2 text-right font-medium">Symbol</th>
            <th className="py-2 text-right font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {d.similar.map((s) => (
            <tr key={s.symbol} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
              <td className="py-2.5 font-semibold" style={{ color: "var(--fg)" }}>{s.name}</td>
              <td className="py-2.5 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{s.symbol}</td>
              <td className="py-2.5 text-right">
                <Link href={`/stock/${s.symbol}`} className="text-xs font-semibold" style={{ color: "var(--brand)" }}>View →</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FinancialsTab({ d }: { d: StockDetail }) {
  const [sub, setSub] = useState<(typeof FIN_TABS)[number]>("P&L");
  const map: Record<(typeof FIN_TABS)[number], FT> = {
    "Quarterly": d.financials.quarterly,
    "P&L": d.financials.profitLoss,
    "Balance Sheet": d.financials.balanceSheet,
    "Cash Flow": d.financials.cashFlow,
    "Ratios": d.financials.ratios,
  };
  return (
    <div className="space-y-3">
      <div className="no-scrollbar flex gap-1 overflow-x-auto">
        {FIN_TABS.map((t) => (
          <button key={t} onClick={() => setSub(t)} className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors"
            style={{ background: sub === t ? "var(--brand-500)" : "var(--topbar-search-bg)", color: sub === t ? "#fff" : "var(--fg-muted)" }}>
            {t}
          </button>
        ))}
      </div>
      <FinTable t={map[sub]} />
      <p className="text-[10px]" style={{ color: "var(--fg-faint)" }}>₹ in crore unless noted. Illustrative model estimates.</p>
    </div>
  );
}

function FinTable({ t }: { t: FT }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px]" style={{ color: "var(--fg-faint)" }}>
            <th className="py-2 pr-3 font-medium sticky left-0" style={{ background: "var(--glass-bg)" }}>Metric</th>
            {t.columns.map((c) => <th key={c} className="py-2 px-2 text-right font-medium whitespace-nowrap">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((row) => (
            <tr key={row.label} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
              <td className="py-2 pr-3 font-semibold sticky left-0 whitespace-nowrap" style={{ color: "var(--fg)", background: "var(--glass-bg)" }}>{row.label}</td>
              {row.values.map((v, i) => (
                <td key={i} className="py-2 px-2 text-right font-mono whitespace-nowrap" style={{ color: "var(--fg-muted)" }}>
                  {row.isPct ? `${v}%` : inGroup(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShareholdingTab({ d }: { d: StockDetail }) {
  const latest = d.shareholding[d.shareholding.length - 1];
  const segs = [
    { k: "Promoter", v: latest.promoter, c: "var(--brand-500)" },
    { k: "FII", v: latest.fii, c: "#04a37d" },
    { k: "DII", v: latest.dii, c: "#2bd09b" },
    { k: "Public", v: latest.public, c: "var(--fg-faint)" },
  ];
  return (
    <div className="space-y-4">
      <div className="flex h-4 w-full overflow-hidden rounded-full">
        {segs.map((s) => <div key={s.k} style={{ width: `${s.v}%`, background: s.c }} title={`${s.k} ${s.v}%`} />)}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {segs.map((s) => (
          <div key={s.k} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.c }} />
            <span style={{ color: "var(--fg-muted)" }}>{s.k}</span>
            <span className="ml-auto font-mono font-semibold" style={{ color: "var(--fg)" }}>{s.v}%</span>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px]" style={{ color: "var(--fg-faint)" }}>
              <th className="py-2 font-medium">Quarter</th>
              <th className="py-2 text-right font-medium">Promoter</th>
              <th className="py-2 text-right font-medium">FII</th>
              <th className="py-2 text-right font-medium">DII</th>
              <th className="py-2 text-right font-medium">Public</th>
            </tr>
          </thead>
          <tbody>
            {d.shareholding.map((r) => (
              <tr key={r.period} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
                <td className="py-2 font-semibold" style={{ color: "var(--fg)" }}>{r.period}</td>
                <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.promoter}%</td>
                <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.fii}%</td>
                <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.dii}%</td>
                <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.public}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FaqTab({ d }: { d: StockDetail }) {
  const a = d.analysis;
  const faqs = [
    [`What is the current share price of ${a.name}?`, `${a.name} (${a.symbol}) is trading at ${inr(a.price)}, ${a.changePct >= 0 ? "up" : "down"} ${Math.abs(a.changePct)}% on the day.`],
    [`What is the market cap of ${a.name}?`, `The market capitalisation is approximately ${a.fundamentals.marketCap}.`],
    [`What is the P/E ratio of ${a.name}?`, `${a.name} trades at ${a.peStock || "—"}x trailing earnings vs a sector median near ${a.peIndustry}x.`],
    [`What are the ROE and ROCE?`, `ROE is ${a.fundamentals.roe} and ROCE is ${a.fundamentals.roce} (illustrative).`],
    [`Which sector and industry does it belong to?`, `${a.name} is classified under ${d.industry} within the ${d.sector} sector.`],
    [`What does the StockSage Score say?`, `The composite score is ${d.score.overall}/10 — rated ${d.score.label}.`],
  ];
  return <Accordion items={faqs as [string, string][]} />;
}

function Accordion({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-2">
      {items.map(([q, a], i) => (
        <div key={i} className="rounded-xl" style={{ border: "1px solid var(--glass-border)" }}>
          <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold" style={{ color: "var(--fg)" }}>
            {q}
            <ChevronRight size={14} className="shrink-0 transition-transform" style={{ transform: open === i ? "rotate(90deg)" : "none", color: "var(--fg-faint)" }} />
          </button>
          {open === i && <p className="px-3 pb-3 text-[13px]" style={{ color: "var(--fg-muted)" }}>{a}</p>}
        </div>
      ))}
    </div>
  );
}

/* ---- mini chart (reuses lightweight-charts like /chart) ---- */
function MiniChart({ symbol }: { symbol: string }) {
  const { theme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const { createChart, AreaSeries } = await import("lightweight-charts");
      if (disposed) return;
      const css = getComputedStyle(document.documentElement);
      const fg = css.getPropertyValue("--fg-muted").trim() || "#888";
      const grid = css.getPropertyValue("--border").trim() || "#222";
      const brand = css.getPropertyValue("--brand").trim() || "#4ade80";
      const chart = createChart(el, {
        layout: { background: { color: "transparent" }, textColor: fg, fontFamily: "var(--font-ui)" },
        grid: { vertLines: { color: grid }, horzLines: { color: grid } },
        rightPriceScale: { borderColor: grid },
        timeScale: { borderColor: grid, timeVisible: false },
        autoSize: true,
        crosshair: { mode: 1 },
      });
      let candles: { time: string; close: number }[] = [];
      try {
        const res = await fetch(`/api/history/${symbol}?days=260`);
        if (res.ok) {
          const json = await res.json();
          candles = (json.candles as { time: string; close: number }[]).slice(-180);
        }
      } catch { /* empty */ }
      if (disposed) { chart.remove(); return; }
      const series = chart.addSeries(AreaSeries, {
        lineColor: brand, topColor: `color-mix(in srgb, ${brand} 35%, transparent)`, bottomColor: "transparent", lineWidth: 2,
      });
      if (candles.length) series.setData(candles.map((c) => ({ time: c.time, value: c.close })));
      chart.timeScale().fitContent();
      cleanup = () => chart.remove();
    })();
    return () => { disposed = true; cleanup(); };
  }, [symbol, theme]);
  return <div ref={ref} className="h-[240px] w-full" />;
}

function DetailSkeleton({ ticker }: { ticker: string }) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5">
      <div className="skeleton h-4 w-40 rounded" />
      <div className="surface-card p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="skeleton h-12 w-12 rounded-2xl" />
            <div className="space-y-2"><div className="skeleton h-5 w-40 rounded" /><div className="skeleton h-3 w-28 rounded" /></div>
          </div>
          <div className="skeleton h-8 w-24 rounded" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface-card lg:col-span-2 h-64 skeleton" />
        <div className="surface-card h-64 skeleton" />
      </div>
      <p className="text-center text-xs" style={{ color: "var(--fg-faint)" }}>Loading {ticker}…</p>
    </div>
  );
}
