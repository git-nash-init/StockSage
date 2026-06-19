"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gavel, ArrowUp, Loader2 } from "lucide-react";
import { AGENTS } from "@/lib/mock/stocks";

const STANCE = {
  bull: { label: "Buy", color: "var(--up)", bg: "var(--up-soft)" },
  bear: { label: "Avoid", color: "var(--down)", bg: "var(--down-soft)" },
  neutral: { label: "Hold", color: "var(--hold)", bg: "var(--hold-soft)" },
} as const;

const VERDICT_COLOR: Record<string, { color: string; bg: string }> = {
  BUY: { color: "var(--up)", bg: "var(--up-soft)" },
  HOLD: { color: "var(--hold)", bg: "var(--hold-soft)" },
  AVOID: { color: "var(--down)", bg: "var(--down-soft)" },
};

interface Take {
  id: string;
  stance: "bull" | "bear" | "neutral";
  text: string;
}
interface Committee {
  takes: Take[];
  verdict: { rating: "BUY" | "HOLD" | "AVOID"; tally: string; summary: string };
}

export default function AgentsPage() {
  const [query, setQuery] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [committee, setCommittee] = useState<Committee | null>(null);
  const [loading, setLoading] = useState(false);

  const convene = async () => {
    const q = query.trim() || "Reliance";
    setLoading(true);
    setCommittee(null);
    setName(null);
    try {
      const res = await fetch("/api/committee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: q }),
      });
      if (res.ok) {
        const data = await res.json();
        setName(data.name);
        setCommittee(data.committee);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const takeFor = (id: string) => committee?.takes.find((t) => t.id === id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Investment Committee
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Five AI personas (powered by Gemini) debate any stock, then return a verdict.
        </p>
      </div>

      <div className="surface-card flex items-center gap-2 p-2" style={{ borderRadius: 16 }}>
        <Gavel size={18} className="ml-2" style={{ color: "var(--brand)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && convene()}
          placeholder="Convene the committee on… (e.g. Reliance, Infosys, ITC)"
          className="flex-1 bg-transparent px-1 py-2 text-sm outline-none"
          style={{ color: "var(--fg)" }}
        />
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={convene}
          disabled={loading}
          className="grid h-9 w-9 place-items-center rounded-xl text-white disabled:opacity-60"
          style={{ background: "var(--brand-gradient)" }}
          aria-label="Convene committee"
        >
          {loading ? <Loader2 size={17} className="animate-spin" /> : <ArrowUp size={17} strokeWidth={2.5} />}
        </motion.button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((a, i) => {
          const take = takeFor(a.id);
          const stance = STANCE[take?.stance ?? a.stance];
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="surface-card p-4"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full text-xl" style={{ background: "var(--surface-2)" }}>
                  {a.emoji}
                </span>
                <div className="min-w-0">
                  <div className="font-bold" style={{ color: "var(--fg-strong)" }}>
                    {a.name}
                  </div>
                  <div className="text-xs" style={{ color: "var(--fg-subtle)" }}>
                    {a.role}
                  </div>
                </div>
                {(take || !committee) && (
                  <span className="ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: stance.bg, color: stance.color }}>
                    {take ? stance.label : ""}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
                {loading ? <span className="skeleton block h-10 rounded" /> : take?.text ?? a.blurb}
              </p>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {committee && name && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="surface-card overflow-hidden">
            <div className="px-5 py-3 text-sm font-bold text-white" style={{ background: "var(--brand-gradient)" }}>
              ⚖️ Committee verdict on {name}
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="rounded-full px-3 py-1 text-sm font-bold"
                  style={VERDICT_COLOR[committee.verdict.rating] ? { background: VERDICT_COLOR[committee.verdict.rating].bg, color: VERDICT_COLOR[committee.verdict.rating].color } : {}}
                >
                  {committee.verdict.rating} · {committee.verdict.tally}
                </span>
              </div>
              <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
                {committee.verdict.summary}
              </p>
              <p className="mt-3 text-[11px]" style={{ color: "var(--fg-faint)" }}>
                Sage can make mistakes. Not investment advice.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
