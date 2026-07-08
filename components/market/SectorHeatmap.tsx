"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { pct, clamp } from "@/lib/utils";
import type { SectorRow } from "@/lib/types";

/** Color-mix intensity scaled to |changePct|, capped at 3% for full saturation. */
function tileColor(changePct: number) {
  const intensity = clamp(Math.abs(changePct) / 3, 0.15, 1);
  const base = changePct >= 0 ? "var(--up)" : "var(--down)";
  return {
    background: `color-mix(in srgb, ${base} ${Math.round(intensity * 32)}%, var(--glass-bg))`,
    border: `1px solid color-mix(in srgb, ${base} ${Math.round(intensity * 45)}%, var(--glass-border))`,
    color: base,
  };
}

export function SectorHeatmap({ sectors, linkTo = "/deep-dive/sector-analysis" }: { sectors: SectorRow[]; linkTo?: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {sectors.map((s, i) => {
        const col = tileColor(s.changePct);
        return (
          <motion.div
            key={s.sector}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.35, ease: "easeOut" }}
          >
            <Link
              href={`${linkTo}?sector=${encodeURIComponent(s.sector)}`}
              className="card-lift group flex h-28 flex-col justify-between rounded-2xl p-3.5"
              style={{ background: col.background, border: col.border }}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-sm font-bold leading-tight" style={{ color: "var(--fg-strong)" }}>
                  {s.sector}
                </span>
                <ArrowUpRight size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: col.color }} />
              </div>
              <div>
                <div className="text-lg font-extrabold" style={{ color: col.color }}>
                  {pct(s.changePct)}
                </div>
                <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>
                  {s.industries} industr{s.industries === 1 ? "y" : "ies"} · {s.stocks} stocks
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
