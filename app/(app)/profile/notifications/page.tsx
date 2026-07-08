"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";

const ITEMS = [
  { key: "price", label: "Price alerts", blurb: "When a watchlist stock moves sharply" },
  { key: "earnings", label: "Earnings updates", blurb: "When a holding reports quarterly results" },
  { key: "digest", label: "Daily digest", blurb: "A morning summary of your portfolio" },
];

export default function NotificationsPage() {
  const [on, setOn] = useState<Record<string, boolean>>({ price: true, earnings: true, digest: false });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut" }}
      className="surface-card p-5 space-y-4"
    >
      <div className="flex items-center gap-2">
        <Bell size={18} style={{ color: "var(--brand)" }} />
        <h1 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Notifications
        </h1>
      </div>
      <p className="text-[12px]" style={{ color: "var(--fg-faint)" }}>
        Preview of upcoming notification controls — delivery isn&apos;t wired up yet.
      </p>

      <div className="space-y-2">
        {ITEMS.map((item) => (
          <div key={item.key} className="flex items-center justify-between rounded-xl p-3" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
            <div>
              <div className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>{item.label}</div>
              <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>{item.blurb}</div>
            </div>
            <button
              onClick={() => setOn((s) => ({ ...s, [item.key]: !s[item.key] }))}
              className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
              style={{ background: on[item.key] ? "var(--brand)" : "var(--border)" }}
              aria-label={`Toggle ${item.label}`}
            >
              <motion.span
                className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
                animate={{ x: on[item.key] ? 22 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
