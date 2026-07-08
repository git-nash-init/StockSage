"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, TrendingUp, Play, MessageCircle, ChevronRight, CircleCheck,
} from "lucide-react";
import { useUser } from "@/lib/use-user";
import { RELIANCE_ANALYSIS, INDICES } from "@/lib/mock/stocks";
import { SectorHeatmap } from "@/components/market/SectorHeatmap";
import { inr, pct } from "@/lib/utils";
import type { SectorRow } from "@/lib/types";

const FAQS: [string, string][] = [
  ["What is StockSage AI?", "Sage is an AI research assistant that reads price action, filings and fundamentals for NSE/BSE stocks and explains the bull case, bear case, and trade-offs — with sources cited."],
  ["Does it tell you to buy or sell?", "No. Sage is a research tool, not a SEBI-registered investment advisor. It never gives personalised buy/sell instructions — only grounded observations."],
  ["How is this different from a stock screener?", "Screeners give you numbers. Sage explains what the numbers mean, debates them across multiple AI personas, and answers follow-up questions in plain English."],
  ["Is the data real-time?", "Quotes are sourced from Yahoo Finance and are typically delayed ~15 minutes, clearly labeled as EOD/LIVE in the ticker."],
  ["Is it really free?", "Yes — a generous daily AI quota, unlimited stock pages, and unlimited portfolio holdings, with no card required to start."],
];

export default function DiscoverPage() {
  const { user } = useUser();
  const a = RELIANCE_ANALYSIS;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-16 px-4 py-10">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide"
          style={{ background: "var(--up-soft)", color: "var(--up)" }}
        >
          Built for Indian markets (NSE/BSE) · Free for retail · Research, not advice
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06, ease: "easeOut" }}
          className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl"
          style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}
        >
          Equity research that <span className="text-gradient">explains itself</span>, not just predicts.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, ease: "easeOut" }}
          className="mx-auto mt-3 max-w-xl text-sm sm:text-base" style={{ color: "var(--fg-muted)" }}
        >
          Ask Sage anything about a stock — get a cited, evidence-backed read on valuation, momentum
          and quality, then debate it with a 12-agent investment committee.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, ease: "easeOut" }} className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href={user ? "/" : "/signup"} className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-lg" style={{ background: "var(--brand-gradient)" }}>
            Start researching free <ArrowRight size={15} />
          </Link>
          <a href="#demo" className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors hover:[background:var(--topbar-search-bg)]" style={{ color: "var(--fg-muted)", border: "1px solid var(--glass-border)" }}>
            <Play size={14} /> See it work
          </a>
        </motion.div>
      </section>

      {/* ── Market strip ─────────────────────────────────── */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {INDICES.map((idx) => {
          const up = idx.changePct >= 0;
          return (
            <div key={idx.name} className="surface-card p-3.5 text-center">
              <div className="text-[11px] font-bold" style={{ color: "var(--fg-faint)" }}>{idx.name}</div>
              <div className="mt-1 font-mono text-lg font-extrabold" style={{ color: "var(--fg-strong)" }}>{idx.value.toLocaleString("en-IN")}</div>
              <div className="text-xs font-bold" style={{ color: up ? "var(--up)" : "var(--down)" }}>{pct(idx.changePct)}</div>
            </div>
          );
        })}
        <p className="col-span-2 sm:col-span-4 text-center text-[11px]" style={{ color: "var(--fg-faint)" }}>Built for the Indian market · NSE &amp; BSE</p>
      </section>

      {/* ── AI research demo ─────────────────────────────── */}
      <section id="demo" className="scroll-mt-20">
        <SectionHeader eyebrow="Live example" title="An analysis that reads like an analyst wrote it" />
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} className="liquid-glass mt-6 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3" style={{ background: "var(--brand-gradient)" }}>
            <Sparkles size={14} className="text-white" />
            <span className="text-xs font-bold text-white">Researching {a.name}…</span>
            <span className="ml-auto flex gap-1">
              {[0, 1, 2].map((i) => <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-white" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />)}
            </span>
          </div>
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-lg font-bold" style={{ color: "var(--fg-strong)" }}>{a.name} <span className="text-sm font-semibold" style={{ color: "var(--fg-faint)" }}>{a.symbol}</span></div>
                <div className="mt-1 flex items-center gap-2 text-sm">
                  <span className="font-bold" style={{ color: "var(--rose)" }}>{a.signal}</span>
                  <span style={{ color: "var(--fg-subtle)" }}>{a.signalNote}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-extrabold" style={{ color: "var(--fg-strong)" }}>{inr(a.price)}</div>
                <div className="text-sm font-bold" style={{ color: "var(--down)" }}>{pct(a.changePct)}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DemoStat label="Market Cap" value={a.fundamentals.marketCap} />
              <DemoStat label="P/E" value={`${a.peStock}x`} />
              <DemoStat label="ROE" value={a.fundamentals.roe} />
              <DemoStat label="FII flow" value="Watch" />
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold w-fit" style={{ background: "var(--up-soft)", color: "var(--up)" }}>
              <CircleCheck size={12} /> Evidence-backed · {a.sources.length} cited sources
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Scenario Lab ─────────────────────────────────── */}
      <ScenarioLab />

      {/* ── Sector heatmap ────────────────────────────────── */}
      <section>
        <SectionHeader eyebrow="Markets" title="Sector heatmap at a glance" />
        <div className="mt-6">
          <SectorHeatmapLive />
        </div>
        <div className="mt-4 text-center">
          <Link href="/deep-dive/sectors" className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: "var(--brand)" }}>
            Explore all sectors <ChevronRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── WhatsApp promo ────────────────────────────────── */}
      <section className="liquid-glass overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide" style={{ background: "var(--up-soft)", color: "var(--up)" }}>
              NOW ON WHATSAPP
            </span>
            <h3 className="mt-2 text-xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>Same Sage, in your messages.</h3>
            <p className="mt-1 max-w-md text-sm" style={{ color: "var(--fg-muted)" }}>
              Ask @TICKER, request a quick take on any stock, get charts sent straight to WhatsApp.
              No app install — just link your account from Preferences.
            </p>
          </div>
          <Link href="/profile/preferences" className="flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-lg" style={{ background: "#22c55e" }}>
            <MessageCircle size={16} /> Link WhatsApp
          </Link>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────── */}
      <section className="text-center">
        <SectionHeader eyebrow="Pricing" title="Free. To start. For Indian retail." center />
        <div className="mx-auto mt-6 max-w-sm">
          <div className="surface-card p-6">
            <div className="font-mono text-4xl font-extrabold" style={{ color: "var(--fg-strong)" }}>₹0</div>
            <div className="text-xs font-semibold" style={{ color: "var(--fg-faint)" }}>TO START</div>
            <ul className="mt-4 space-y-2 text-left text-sm" style={{ color: "var(--fg-muted)" }}>
              {["Generous daily AI quota", "Unlimited stock pages", "Unlimited portfolio holdings", "EOD price data"].map((f) => (
                <li key={f} className="flex gap-2"><CircleCheck size={15} style={{ color: "var(--up)" }} className="mt-0.5 shrink-0" /><span>{f}</span></li>
              ))}
            </ul>
            <Link href={user ? "/" : "/signup"} className="mt-5 block rounded-xl py-2.5 text-sm font-bold text-white" style={{ background: "var(--brand-gradient)" }}>
              Create free account
            </Link>
            <p className="mt-2 text-[11px]" style={{ color: "var(--fg-faint)" }}>No subscription · No card to start · Optional pay-as-you-use credits</p>
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────── */}
      <section>
        <SectionHeader eyebrow="FAQ" title="You'd ask these. We did too." />
        <div className="mt-6 space-y-2">
          {FAQS.map(([q, ans], i) => <FaqItem key={i} q={q} a={ans} />)}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <div className="text-[11px] font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>{eyebrow}</div>
      <h2 className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>{title}</h2>
    </div>
  );
}

function DemoStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl p-2.5" style={{ background: "var(--topbar-search-bg)" }}>
      <div className="text-[10px]" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className="font-mono text-sm font-bold" style={{ color: "var(--fg)" }}>{value}</div>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="surface-card overflow-hidden">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" style={{ color: "var(--fg)" }}>
        {q}
        <ChevronRight size={14} className="shrink-0 transition-transform" style={{ transform: open ? "rotate(90deg)" : "none", color: "var(--fg-faint)" }} />
      </button>
      {open && <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{a}</p>}
    </div>
  );
}

function SectorHeatmapLive() {
  const [sectors, setSectors] = useState<SectorRow[] | null>(null);
  useEffect(() => { fetch("/api/sectors").then((r) => r.json()).then((d) => setSectors(d.sectors ?? [])); }, []);
  if (!sectors) return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>;
  return <SectorHeatmap sectors={sectors.slice(0, 8)} />;
}

function ScenarioLab() {
  const [symbol, setSymbol] = useState("TATAMOTORS");
  const [growth, setGrowth] = useState(12);
  const [margin, setMargin] = useState(9);
  const [multiple, setMultiple] = useState(18);
  const [price, setPrice] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/quote/${symbol}`).then((r) => (r.ok ? r.json() : null)).then((q) => setPrice(q?.live_close ?? null));
  }, [symbol]);

  const band = useMemo(() => {
    if (!price) return null;
    // Illustrative fair-value model: current price scaled by growth/margin/multiple deltas vs baseline assumptions.
    const growthFactor = 1 + (growth - 10) / 100;
    const marginFactor = 1 + (margin - 8) / 100;
    const multipleFactor = multiple / 18;
    const base = price * growthFactor * marginFactor * multipleFactor;
    return { low: base * 0.85, base, high: base * 1.15 };
  }, [price, growth, margin, multiple]);

  return (
    <section>
      <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>Scenario Lab</span>
      <h2 className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
        Stress-test your thesis. Drag the sliders.
      </h2>
      <p className="mt-1 max-w-xl text-sm" style={{ color: "var(--fg-muted)" }}>
        Change revenue growth, margin, and exit multiple assumptions and watch the illustrative
        fair-value band reshape in real time. A simplified model — not a valuation you should trade on.
      </p>

      <div className="liquid-glass mt-6 grid gap-6 p-5 sm:grid-cols-2">
        <div className="space-y-5">
          <div>
            <label className="mb-1 flex justify-between text-xs font-semibold" style={{ color: "var(--fg-muted)" }}>
              <span>Stock</span>
            </label>
            <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }}>
              {["TATAMOTORS", "RELIANCE", "TCS", "INFY", "ITC"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <SliderField label="Revenue growth" value={growth} onChange={setGrowth} min={-5} max={30} suffix="%" />
          <SliderField label="Operating margin" value={margin} onChange={setMargin} min={2} max={25} suffix="%" />
          <SliderField label="Exit P/E multiple" value={multiple} onChange={setMultiple} min={6} max={45} suffix="x" />
        </div>

        <div className="flex flex-col justify-center rounded-xl p-4 text-center" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
          <div className="text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-faint)" }}>NSE · {symbol}</div>
          <div className="mt-1 text-[11px]" style={{ color: "var(--fg-faint)" }}>MODELED FAIR VALUE</div>
          {band ? (
            <>
              <div className="mt-2 font-mono text-2xl font-extrabold" style={{ color: "var(--fg-strong)" }}>{inr(band.base, { decimals: 0 })}</div>
              <div className="mt-1 text-xs font-mono" style={{ color: "var(--fg-muted)" }}>{inr(band.low, { decimals: 0 })} – {inr(band.high, { decimals: 0 })}</div>
              {price && (
                <div className="mt-3 flex items-center justify-center gap-1.5 text-xs">
                  <TrendingUp size={12} style={{ color: band.base >= price ? "var(--up)" : "var(--down)" }} />
                  <span style={{ color: band.base >= price ? "var(--up)" : "var(--down)" }}>
                    {band.base >= price ? "+" : ""}{(((band.base - price) / price) * 100).toFixed(1)}% vs current {inr(price, { decimals: 0 })}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="skeleton mt-2 h-8 w-32 rounded" />
          )}
        </div>
      </div>
    </section>
  );
}

function SliderField({ label, value, onChange, min, max, suffix }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; suffix: string }) {
  return (
    <div>
      <label className="mb-1 flex justify-between text-xs font-semibold" style={{ color: "var(--fg-muted)" }}>
        <span>{label}</span>
        <span className="font-mono" style={{ color: "var(--brand)" }}>{value}{suffix}</span>
      </label>
      <input
        type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-current"
        style={{ color: "var(--brand)" }}
      />
    </div>
  );
}
