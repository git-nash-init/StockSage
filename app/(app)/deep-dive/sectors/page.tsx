"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LayoutGrid } from "lucide-react";
import { DeepDiveNav } from "@/components/market/DeepDiveNav";
import { SectorHeatmap } from "@/components/market/SectorHeatmap";
import type { SectorRow } from "@/lib/types";

export default function SectorsHeatmapPage() {
  const [sectors, setSectors] = useState<SectorRow[] | null>(null);

  useEffect(() => {
    fetch("/api/sectors")
      .then((r) => r.json())
      .then((d) => setSectors(d.sectors ?? []));
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: "easeOut" }}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color: "var(--brand)" }}>
          <LayoutGrid size={14} /> Deep Dive
        </div>
        <h1 className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          All NSE &amp; BSE sectors
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Weighted by market cap · click a sector to drill into its industries.
        </p>
      </motion.div>

      <DeepDiveNav />

      {!sectors ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : (
        <SectorHeatmap sectors={sectors} />
      )}

      <p className="text-center text-[11px]" style={{ color: "var(--fg-faint)" }}>
        Derived from the tracked stock universe. Illustrative, not exhaustive of every NSE/BSE listing.
      </p>
    </div>
  );
}
