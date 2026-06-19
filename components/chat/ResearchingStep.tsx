"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown, FileText, BarChart2, Newspaper } from "lucide-react";
import type { SourceCite } from "@/lib/types";

const KIND_ICON = {
  Filing: FileText,
  Screener: BarChart2,
  News: Newspaper,
} as const;

export function ResearchingStep({
  name,
  seconds,
  sources,
  defaultOpen = false,
}: {
  name: string;
  seconds: number;
  sources: SourceCite[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const filings = sources.filter((s) => s.kind === "Filing").length;
  const screener = sources.filter((s) => s.kind === "Screener").length;
  const news = sources.filter((s) => s.kind === "News").length;

  return (
    <div className="surface-card overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
        style={{ background: "var(--brand-gradient)" }}
        aria-expanded={open}
      >
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20 text-white">
          <Check size={15} strokeWidth={3} />
        </span>
        <span className="flex-1 text-sm font-semibold text-white">
          Researched {name} · {sources.length} sources · {seconds.toFixed(2)}s
        </span>
        <ChevronDown
          size={18}
          className="text-white/90 transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-3">
              <div className="mb-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                <Tag>{filings} Filings</Tag>
                <Tag>{screener} Screener</Tag>
                <Tag>📰 {news} News</Tag>
                <Tag>live price</Tag>
              </div>
              <ul className="space-y-1.5">
                {sources.map((s, i) => {
                  const Icon = KIND_ICON[s.kind];
                  return (
                    <li key={i}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:[background:var(--surface-2)]"
                        style={{ color: "var(--fg-muted)" }}
                      >
                        <Icon size={14} style={{ color: "var(--brand)" }} />
                        <span className="truncate" style={{ color: "var(--fg)" }}>
                          {s.title}
                        </span>
                        <span style={{ color: "var(--fg-faint)" }}>· {s.domain}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="rounded-md px-2 py-0.5"
      style={{ background: "var(--surface-2)", color: "var(--fg-muted)" }}
    >
      {children}
    </span>
  );
}
