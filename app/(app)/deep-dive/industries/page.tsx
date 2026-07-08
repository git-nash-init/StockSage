"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutGrid, Search, ArrowUpDown } from "lucide-react";
import { DeepDiveNav } from "@/components/market/DeepDiveNav";
import { pct } from "@/lib/utils";
import type { IndustryRow } from "@/lib/types";

type SortKey = "marketCapCr" | "stocks" | "pe" | "changePct" | "salesGrowth";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "marketCapCr", label: "Market Cap (Cr)" },
  { key: "stocks", label: "Stocks" },
  { key: "pe", label: "P/E" },
  { key: "changePct", label: "Change" },
  { key: "salesGrowth", label: "Sales Growth" },
];

export default function IndustriesPage() {
  const [industries, setIndustries] = useState<IndustryRow[] | null>(null);
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("marketCapCr");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);

  useEffect(() => {
    fetch("/api/industries")
      .then((r) => r.json())
      .then((d) => setIndustries(d.industries ?? []));
  }, []);

  const rows = useMemo(() => {
    if (!industries) return [];
    const term = q.trim().toLowerCase();
    const filtered = term
      ? industries.filter((r) => r.industry.toLowerCase().includes(term) || r.sector.toLowerCase().includes(term))
      : industries;
    return [...filtered].sort((a, b) => (a[sortKey] - b[sortKey]) * sortDir);
  }, [industries, q, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 1 ? -1 : 1));
    else { setSortKey(key); setSortDir(-1); }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: "easeOut" }}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>
          <LayoutGrid size={14} /> Deep Dive
        </div>
        <h1 className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          All NSE &amp; BSE industries
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Stack-rank by market cap, valuation, or sales growth. Click any row for its constituents.
        </p>
      </motion.div>

      <DeepDiveNav />

      <div className="liquid-glass flex items-center gap-2 p-2">
        <Search size={17} className="ml-2 shrink-0" style={{ color: "var(--fg-subtle)" }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for any industry…"
          className="flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:opacity-50"
          style={{ color: "var(--fg)" }}
        />
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs" style={{ color: "var(--fg-faint)" }}>
                <th className="px-4 py-3 font-semibold">Industry</th>
                {COLUMNS.map((c) => (
                  <th key={c.key} className="px-3 py-3 text-right font-semibold">
                    <button onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 transition-colors hover:[color:var(--fg)]">
                      {c.label}
                      <ArrowUpDown size={11} style={{ opacity: sortKey === c.key ? 1 : 0.35 }} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!industries ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-t" style={{ borderColor: "var(--glass-border)" }}>
                    <td colSpan={6} className="px-4 py-3"><div className="skeleton h-5 rounded" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center" style={{ color: "var(--fg-faint)" }}>No industries match &quot;{q}&quot;.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.industry} className="border-t transition-colors hover:[background:var(--topbar-search-bg)]" style={{ borderColor: "var(--glass-border)" }}>
                    <td className="px-4 py-3">
                      <Link href={`/deep-dive/sector-analysis?sector=${encodeURIComponent(r.sector)}`} className="font-semibold hover:underline" style={{ color: "var(--fg)" }}>
                        {r.industry}
                      </Link>
                      <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>{r.sector}</div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono" style={{ color: "var(--fg-muted)" }}>₹{r.marketCapCr.toLocaleString("en-IN")}Cr</td>
                    <td className="px-3 py-3 text-right font-mono" style={{ color: "var(--fg-muted)" }}>{r.stocks}</td>
                    <td className="px-3 py-3 text-right font-mono" style={{ color: "var(--fg)" }}>{r.pe}x</td>
                    <td className="px-3 py-3 text-right font-mono font-semibold" style={{ color: r.changePct >= 0 ? "var(--up)" : "var(--down)" }}>{pct(r.changePct)}</td>
                    <td className="px-3 py-3 text-right font-mono" style={{ color: "var(--up)" }}>+{r.salesGrowth}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
