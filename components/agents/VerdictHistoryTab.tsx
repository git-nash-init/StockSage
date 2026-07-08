"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/use-user";
import type { CommitteeVerdictRow } from "@/lib/types";

const RATING_COLOR: Record<string, { color: string; bg: string }> = {
  BUY: { color: "var(--up)", bg: "var(--up-soft)" },
  HOLD: { color: "var(--hold)", bg: "var(--hold-soft)" },
  AVOID: { color: "var(--down)", bg: "var(--down-soft)" },
};

export function VerdictHistoryTab() {
  const { user } = useUser();
  const [verdicts, setVerdicts] = useState<CommitteeVerdictRow[] | null>(null);

  useEffect(() => {
    if (!user) { setVerdicts([]); return; }
    fetch("/api/committee/verdicts").then((r) => r.json()).then((d) => setVerdicts(d.verdicts ?? []));
  }, [user]);

  if (!user) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Sign in to save and review past committee verdicts.</p>
        <Link href="/login" className="mt-3 inline-block rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "var(--brand-gradient)" }}>Log in</Link>
      </div>
    );
  }

  if (!verdicts) {
    return <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}</div>;
  }

  if (verdicts.length === 0) {
    return <p className="py-6 text-center text-sm" style={{ color: "var(--fg-faint)" }}>No verdicts yet — run the committee on a stock above.</p>;
  }

  return (
    <div className="divide-y" style={{ borderColor: "var(--glass-border)" }}>
      {verdicts.map((v) => {
        const col = RATING_COLOR[v.rating];
        return (
          <div key={v.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <div className="text-sm font-semibold" style={{ color: "var(--fg)" }}>{v.name} <span style={{ color: "var(--fg-faint)" }}>{v.symbol}</span></div>
              <div className="truncate text-[11px]" style={{ color: "var(--fg-faint)" }}>{v.summary}</div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={col ? { background: col.bg, color: col.color } : {}}>{v.rating}</span>
              <span className="text-[10px]" style={{ color: "var(--fg-faint)" }}>{new Date(v.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
