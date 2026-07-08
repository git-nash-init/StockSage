"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const TABS = [
  { href: "/deep-dive", label: "Stocks" },
  { href: "/deep-dive/sectors", label: "Sectors" },
  { href: "/deep-dive/industries", label: "Industries" },
  { href: "/deep-dive/sector-analysis", label: "Sector Analysis" },
];

export function DeepDiveNav() {
  const pathname = usePathname();

  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl p-1" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
      {TABS.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className="relative rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors"
            style={{ color: active ? "#fff" : "var(--fg-muted)" }}
          >
            {active && (
              <motion.span
                layoutId="deep-dive-nav-active"
                className="absolute inset-0 -z-10 rounded-lg"
                style={{ background: "var(--brand-gradient)" }}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
