"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, TrendingUp, ShieldAlert, Scale, ChevronRight, ArrowRight } from "lucide-react";
import { inr } from "@/lib/utils";
import type { StockDetail } from "@/lib/types";

const inGroup = (n: number) => n.toLocaleString("en-IN");

export default function DeepDiveSymbolPage() {
  const params = useParams();
  const symbol = String(params.symbol || "RELIANCE").toUpperCase();
  const [d, setD] = useState<StockDetail | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    setD(null);
    setErr(false);
    fetch(`/api/stock/${symbol}/detail`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setD)
      .catch(() => setErr(true));
  }, [symbol]);

  if (err) return <div className="mx-auto max-w-3xl px-4 py-16 text-center" style={{ color: "var(--fg-muted)" }}>Couldn&apos;t load {symbol}.</div>;
  if (!d) return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-6">
      <div className="skeleton h-8 w-64 rounded" />
      <div className="surface-card h-40 skeleton" />
      <div className="surface-card h-64 skeleton" />
    </div>
  );

  const a = d.analysis;
  const pl = d.financials.profitLoss;
  const revRow = pl.rows.find((r) => r.label === "Revenue")!;
  const npRow = pl.rows.find((r) => r.label === "Net Profit")!;
  const epsRow = pl.rows.find((r) => r.label.startsWith("EPS"))!;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6">
      <nav className="flex items-center gap-1.5 text-xs" style={{ color: "var(--fg-faint)" }}>
        <Link href="/deep-dive" className="hover:underline">Deep Dive</Link>
        <ChevronRight size={12} />
        <span style={{ color: "var(--fg-muted)" }}>{a.symbol}</span>
      </nav>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: "easeOut" }}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>
          <FileText size={14} /> Deep Dive Report
        </div>
        <h1 className="mt-1 text-3xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          {a.name} <span className="text-base font-bold" style={{ color: "var(--fg-faint)" }}>{a.symbol}</span>
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
          <Link href={`/deep-dive/sector-analysis?sector=${encodeURIComponent(d.sector)}`} className="hover:underline" style={{ color: "var(--brand)" }}>
            {d.sector}
          </Link>{" "}
          · {d.industry} · last close {inr(a.price)} · StockSage Score {d.score.overall}/10 ({d.score.label})
        </p>
        <Link href={`/stock/${a.symbol}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: "var(--brand)" }}>
          Full stock page <ArrowRight size={14} />
        </Link>
      </motion.div>

      <Section icon={<TrendingUp size={16} />} title="Investment Thesis">
        <p>{d.about}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-bold" style={{ color: "var(--up)" }}>Bull case</div>
            <ul className="space-y-1">{d.strengths.map((s, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--up)" }}>•</span><span>{s}</span></li>)}</ul>
          </div>
          <div>
            <div className="mb-1 text-xs font-bold" style={{ color: "var(--down)" }}>Bear case</div>
            <ul className="space-y-1">{d.weaknesses.map((s, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--down)" }}>•</span><span>{s}</span></li>)}</ul>
          </div>
        </div>
      </Section>

      <Section icon={<Scale size={16} />} title="Financials (₹ Cr)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs" style={{ color: "var(--fg-faint)" }}>
                <th className="py-2 font-medium">Year</th>
                <th className="py-2 text-right font-medium">Revenue</th>
                <th className="py-2 text-right font-medium">Net Profit</th>
                <th className="py-2 text-right font-medium">EPS</th>
              </tr>
            </thead>
            <tbody>
              {pl.columns.map((yr, i) => (
                <tr key={yr} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
                  <td className="py-2 font-semibold" style={{ color: "var(--fg)" }}>{yr}</td>
                  <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{inGroup(revRow.values[i])}</td>
                  <td className="py-2 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{inGroup(npRow.values[i])}</td>
                  <td className="py-2 text-right font-mono" style={{ color: "var(--fg)" }}>{epsRow.values[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {d.similar.length > 0 && (
        <Section icon={<Scale size={16} />} title="Peers">
          <div className="flex flex-wrap gap-2">
            {d.similar.map((s) => (
              <Link key={s.symbol} href={`/deep-dive/${s.symbol}`} className="rounded-full px-3 py-1.5 text-xs font-semibold transition-colors hover:[background:var(--topbar-search-bg)]" style={{ border: "1px solid var(--glass-border)", color: "var(--fg)" }}>
                {s.name}
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section icon={<ShieldAlert size={16} />} title="Key Risks">
        <ul className="space-y-1.5">
          {d.weaknesses.map((w, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--down)" }}>•</span><span>{w}</span></li>)}
        </ul>
      </Section>

      <Section icon={<FileText size={16} />} title="Sources">
        <ul className="space-y-1.5">
          {a.sources.map((s, i) => (
            <li key={i}>
              <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline" style={{ color: "var(--brand)" }}>{s.title}</a>{" "}
              <span style={{ color: "var(--fg-faint)" }}>· {s.domain}</span>
            </li>
          ))}
        </ul>
      </Section>

      <p className="text-[11px]" style={{ color: "var(--fg-faint)" }}>Figures are illustrative model estimates. Sage can make mistakes. Not investment advice.</p>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} className="surface-card p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold" style={{ color: "var(--brand)" }}>{icon} {title}</h2>
      <div className="text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{children}</div>
    </motion.section>
  );
}
