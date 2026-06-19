"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gavel, ArrowUp } from "lucide-react";
import { AGENTS, findQuote } from "@/lib/mock/stocks";
import type { AgentPersona } from "@/lib/types";

const STANCE = {
  bull: { label: "Buy", color: "var(--up)", bg: "var(--up-soft)" },
  bear: { label: "Avoid", color: "var(--down)", bg: "var(--down-soft)" },
  neutral: { label: "Hold", color: "var(--hold)", bg: "var(--hold-soft)" },
} as const;

function takeFor(agent: AgentPersona, stock: string) {
  const map: Record<string, string> = {
    value: `At current multiples ${stock} offers little margin of safety; I'd wait for a cheaper entry.`,
    momentum: `${stock} is trading below its 200-DMA — trend is not my friend here yet. Neutral until it reclaims it.`,
    quant: `On my composite factor score ${stock} ranks mid-pack: weak value offset by decent size and liquidity.`,
    risk: `Drawdown risk is elevated and volume is spiking — I'd cap position size on ${stock}.`,
    macro: `Sector tailwinds and a stable rupee make ${stock} a reasonable structural hold through the cycle.`,
  };
  return map[agent.id] ?? `My read on ${stock} is balanced.`;
}

export default function AgentsPage() {
  const [query, setQuery] = useState("");
  const [convened, setConvened] = useState<string | null>(null);

  const convene = () => {
    const q = findQuote(query) ?? findQuote("reliance");
    setConvened(q?.stock_name ?? (query || "Reliance Industries"));
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Investment Committee
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          Five AI personas debate any stock, then return a verdict.
        </p>
      </div>

      {/* Convene bar */}
      <div className="surface-card flex items-center gap-2 p-2" style={{ borderRadius: 16 }}>
        <Gavel size={18} className="ml-2" style={{ color: "var(--brand)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && convene()}
          placeholder="Convene the committee on… (e.g. Reliance, Infosys, ITC)"
          className="flex-1 bg-transparent px-1 py-2 text-sm outline-none"
          style={{ color: "var(--fg)" }}
        />
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={convene}
          className="grid h-9 w-9 place-items-center rounded-xl text-white"
          style={{ background: "var(--brand-gradient)" }}
          aria-label="Convene committee"
        >
          <ArrowUp size={17} strokeWidth={2.5} />
        </motion.button>
      </div>

      {/* Personas */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((a, i) => {
          const stance = STANCE[a.stance];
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
                <span
                  className="ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold"
                  style={{ background: stance.bg, color: stance.color }}
                >
                  {stance.label}
                </span>
              </div>
              <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
                {convened ? takeFor(a, convened) : a.blurb}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Verdict */}
      <AnimatePresence>
        {convened && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-card overflow-hidden"
          >
            <div className="px-5 py-3 text-sm font-bold text-white" style={{ background: "var(--brand-gradient)" }}>
              ⚖️ Committee verdict on {convened}
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: "var(--hold-soft)", color: "var(--hold)" }}>
                  HOLD · 3 Hold / 2 Avoid
                </span>
                <span className="text-sm" style={{ color: "var(--fg-muted)" }}>
                  Split decision — valuation is the sticking point, momentum the swing factor.
                </span>
              </div>
              <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
                The committee leans cautious on {convened}: the macro and quant seats see no urgency to sell,
                but value and risk seats flag a rich multiple with momentum still below trend. Net: hold and
                reassess on a 200-DMA reclaim.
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
