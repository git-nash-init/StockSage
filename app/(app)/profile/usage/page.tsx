"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gauge } from "lucide-react";

export default function UsagePage() {
  const [data, setData] = useState<{ used: number; limit: number; remaining: number } | null>(null);

  useEffect(() => {
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d) => { if (d.authenticated) setData(d); });
  }, []);

  const pct = data ? Math.min(100, Math.round((data.used / data.limit) * 100)) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut" }}
      className="surface-card p-5 space-y-5"
    >
      <div className="flex items-center gap-2">
        <Gauge size={18} style={{ color: "var(--brand)" }} />
        <h1 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          AI Assistant Usage
        </h1>
      </div>

      {!data ? (
        <div className="skeleton h-16 rounded-xl" />
      ) : (
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-sm" style={{ color: "var(--fg-muted)" }}>{pct}% used today</span>
            <span className="font-mono text-sm font-semibold" style={{ color: "var(--fg)" }}>
              {data.used} / {data.limit}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${pct}%`, background: pct >= 100 ? "var(--down)" : "var(--brand-gradient-r)" }}
            />
          </div>
        </div>
      )}

      <div className="rounded-xl p-4 text-sm leading-relaxed" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg-muted)" }}>
        <div className="mb-2 font-bold" style={{ color: "var(--fg-strong)" }}>How it works</div>
        <ul className="space-y-1.5">
          <li>• You get a daily allowance of AI capacity, reset every 24 hours.</li>
          <li>• Casual questions cost less; deep research costs more.</li>
          <li>• Your quota refreshes automatically — no action needed.</li>
          <li>• No charge during the free beta.</li>
        </ul>
      </div>
    </motion.div>
  );
}
