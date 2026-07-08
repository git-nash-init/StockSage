"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutGrid, ArrowRight } from "lucide-react";
import { DeepDiveNav } from "@/components/market/DeepDiveNav";
import { pct } from "@/lib/utils";
import type { SectorRow, IndustryRow } from "@/lib/types";

export default function SectorAnalysisPage() {
  return (
    <Suspense fallback={null}>
      <SectorAnalysisInner />
    </Suspense>
  );
}

function SectorAnalysisInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const active = searchParams.get("sector");

  const [sectors, setSectors] = useState<SectorRow[] | null>(null);
  const [industries, setIndustries] = useState<IndustryRow[] | null>(null);

  useEffect(() => {
    fetch("/api/sectors").then((r) => r.json()).then((d) => setSectors(d.sectors ?? []));
    fetch("/api/industries").then((r) => r.json()).then((d) => setIndustries(d.industries ?? []));
  }, []);

  const selected = active ?? sectors?.[0]?.sector ?? null;
  const constituents = useMemo(
    () => (industries ?? []).filter((i) => i.sector === selected),
    [industries, selected],
  );
  const sectorMeta = sectors?.find((s) => s.sector === selected);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: "easeOut" }}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>
          <LayoutGrid size={14} /> Deep Dive
        </div>
        <h1 className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Sector deep-dive
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Pick a sector to drill into its industries, stock counts, and weighted metrics.
        </p>
      </motion.div>

      <DeepDiveNav />

      {/* Sector chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {!sectors ? (
          Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-9 w-28 shrink-0 rounded-full" />)
        ) : (
          sectors.map((s) => {
            const isActive = s.sector === selected;
            return (
              <button
                key={s.sector}
                onClick={() => router.push(`/deep-dive/sector-analysis?sector=${encodeURIComponent(s.sector)}`)}
                className="shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors"
                style={{
                  background: isActive ? "var(--brand-gradient)" : "var(--topbar-search-bg)",
                  color: isActive ? "#fff" : "var(--fg-muted)",
                  border: "1px solid var(--glass-border)",
                }}
              >
                {s.sector}
              </button>
            );
          })
        )}
      </div>

      {sectorMeta && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Change" value={pct(sectorMeta.changePct)} color={sectorMeta.changePct >= 0 ? "var(--up)" : "var(--down)"} />
          <StatCard label="Market Cap" value={`₹${sectorMeta.marketCapCr.toLocaleString("en-IN")}Cr`} />
          <StatCard label="Weighted P/E" value={`${sectorMeta.pe}x`} />
          <StatCard label="Industries" value={`${sectorMeta.industries}`} />
        </div>
      )}

      {/* Constituent industries */}
      <div className="surface-card overflow-hidden">
        <div className="border-b px-4 py-3 text-sm font-bold" style={{ borderColor: "var(--glass-border)", color: "var(--fg-strong)" }}>
          Industries in {selected ?? "…"}
        </div>
        {!industries ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-10 rounded-lg" />)}
          </div>
        ) : constituents.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm" style={{ color: "var(--fg-faint)" }}>No industries tracked for this sector yet.</p>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--glass-border)" }}>
            {constituents.map((c) => (
              <Link
                key={c.industry}
                href={`/deep-dive/industries`}
                className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:[background:var(--topbar-search-bg)]"
              >
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--fg)" }}>{c.industry}</div>
                  <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>{c.stocks} stocks · P/E {c.pe}x</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold" style={{ color: c.changePct >= 0 ? "var(--up)" : "var(--down)" }}>{pct(c.changePct)}</span>
                  <ArrowRight size={14} className="opacity-0 transition-opacity group-hover:opacity-100" style={{ color: "var(--brand)" }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="surface-card p-4">
      <div className="text-xs" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className="mt-1 font-mono text-lg font-bold" style={{ color: color ?? "var(--fg-strong)" }}>{value}</div>
    </div>
  );
}
