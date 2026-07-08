"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ArrowRight } from "lucide-react";
import { PROMPT_LIBRARY } from "@/lib/mock/stocks";

export default function PromptsPage() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return PROMPT_LIBRARY;
    return PROMPT_LIBRARY.map((g) => ({
      ...g,
      prompts: g.prompts.filter((p) => p.toLowerCase().includes(term)),
    })).filter((g) => g.prompts.length || g.title.toLowerCase().includes(term));
  }, [q]);

  const ask = (prompt: string) => router.push(`/?q=${encodeURIComponent(prompt)}`);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="grid h-9 w-9 place-items-center rounded-xl"
            style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--glass-border)" }}
          >
            <Sparkles size={18} style={{ color: "var(--brand)" }} />
          </div>
          <div>
            <h1
              className="text-2xl font-extrabold"
              style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}
            >
              Prompt library
            </h1>
            <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
              Curated questions across markets, sectors and personal finance. Pick one to launch a chat.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.4, ease: "easeOut" }}
        className="liquid-glass flex items-center gap-2 p-2"
      >
        <Search size={17} className="ml-2 shrink-0" style={{ color: "var(--fg-subtle)" }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search prompts…"
          className="flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:opacity-50"
          style={{ color: "var(--fg)" }}
        />
      </motion.div>

      {/* Groups — bento */}
      <div className="grid gap-4 sm:grid-cols-2">
        {groups.map((g, i) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, y: 14, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.08 + i * 0.04, duration: 0.4, ease: "easeOut" }}
            className="surface-card card-lift p-4"
          >
            <div className="mb-1 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
              {g.title}
            </div>
            <div className="mb-3 text-[12px]" style={{ color: "var(--fg-faint)" }}>
              {g.blurb}
            </div>
            <div className="space-y-1">
              {g.prompts.map((p) => (
                <button
                  key={p}
                  onClick={() => ask(p)}
                  className="group flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:[background:var(--topbar-search-bg)]"
                  style={{ color: "var(--fg)" }}
                >
                  <span className="min-w-0 truncate">{p}</span>
                  <ArrowRight
                    size={14}
                    className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ color: "var(--brand)" }}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <p className="text-center text-[11px]" style={{ color: "var(--fg-faint)" }}>
        Sage can make mistakes. Not investment advice.
      </p>
    </div>
  );
}
