"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gavel, ArrowUp, TrendingUp, TrendingDown, Minus, Scale, ShieldAlert,
  Users, Swords, ChevronRight,
} from "lucide-react";
import { AGENTS } from "@/lib/mock/stocks";
import { useCommitteeStream, type CommitteeStage } from "@/lib/use-committee-stream";
import { ToolkitPanel } from "@/components/agents/ToolkitPanel";
import type { AgentPersona } from "@/lib/types";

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

const STANCE_ICON = { bull: TrendingUp, bear: TrendingDown, neutral: Minus } as const;

const DEPTHS = [
  { id: "snapshot" as const, label: "Snapshot", note: "Fastest · 2 analysts", icon: "⚡" },
  { id: "balanced" as const, label: "Balanced", note: "Recommended · 5 analysts", icon: "✓" },
  { id: "deep" as const, label: "Deep", note: "Most thorough · all experts", icon: "🌊" },
];

const STAGES: { id: CommitteeStage; label: string }[] = [
  { id: "research", label: "Research" },
  { id: "debate", label: "Debate" },
  { id: "risk", label: "Risk" },
  { id: "summary", label: "Summary" },
];

function personasForDepth(depth: "snapshot" | "balanced" | "deep"): AgentPersona[] {
  if (depth === "snapshot") return AGENTS.filter((a) => a.tier === "snapshot");
  if (depth === "balanced") return AGENTS.filter((a) => a.tier === "snapshot" || a.tier === "balanced");
  return AGENTS;
}

export default function AgentsPage() {
  return (
    <Suspense fallback={null}>
      <AgentsPageInner />
    </Suspense>
  );
}

function AgentsPageInner() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"single" | "debate">("single");
  const [depth, setDepth] = useState<"snapshot" | "balanced" | "deep">("balanced");
  const [query, setQuery] = useState(searchParams.get("symbol") ?? "");

  useEffect(() => {
    const s = searchParams.get("symbol");
    if (s) setQuery(s);
  }, [searchParams]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45, ease: "easeOut" }}>
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--glass-border)" }}>
            <Scale size={18} style={{ color: "var(--brand)" }} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
              Agents Community
            </h1>
            <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
              A multi-agent system that mimics a real investment committee — 12 equity AI experts.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Mode tabs */}
      <div className="inline-flex gap-1 rounded-xl p-1" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
        <ModeTab active={mode === "single"} onClick={() => setMode("single")} icon={<Users size={14} />} label="Analyse one stock" />
        <ModeTab active={mode === "debate"} onClick={() => setMode("debate")} icon={<Swords size={14} />} label="Debate stocks" />
      </div>

      {mode === "single" ? (
        <SingleMode query={query} setQuery={setQuery} depth={depth} setDepth={setDepth} />
      ) : (
        <DebateMode depth={depth} setDepth={setDepth} />
      )}

      <ToolkitPanel />
    </div>
  );
}

function ModeTab({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors" style={{ background: active ? "var(--brand-gradient)" : "transparent", color: active ? "#fff" : "var(--fg-muted)" }}>
      {icon} {label}
    </button>
  );
}

function DepthSelector({ depth, setDepth }: { depth: "snapshot" | "balanced" | "deep"; setDepth: (d: "snapshot" | "balanced" | "deep") => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {DEPTHS.map((d) => (
        <button
          key={d.id}
          onClick={() => setDepth(d.id)}
          className="rounded-xl px-3 py-2 text-left transition-colors"
          style={{ background: depth === d.id ? "var(--brand-gradient)" : "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}
        >
          <div className="text-sm font-bold" style={{ color: depth === d.id ? "#fff" : "var(--fg)" }}>{d.icon} {d.label}</div>
          <div className="text-[10px]" style={{ color: depth === d.id ? "rgba(255,255,255,0.85)" : "var(--fg-faint)" }}>{d.note}</div>
        </button>
      ))}
    </div>
  );
}

function StageBar({ stage }: { stage: CommitteeStage }) {
  const activeIdx = STAGES.findIndex((s) => s.id === stage);
  return (
    <div className="flex items-center gap-1.5">
      {STAGES.map((s, i) => {
        const isPast = activeIdx > i || stage === "done";
        const isActive = activeIdx === i;
        return (
          <div key={s.id} className="flex flex-1 items-center gap-1.5">
            <div className="flex-1">
              <div className="h-1 rounded-full" style={{ background: isPast || isActive ? "var(--brand)" : "var(--border)" }} />
              <div className="mt-1 text-[10px] font-bold" style={{ color: isPast || isActive ? "var(--brand)" : "var(--fg-faint)" }}>{s.label}</div>
            </div>
            {i < STAGES.length - 1 && <ChevronRight size={10} style={{ color: "var(--fg-faint)" }} />}
          </div>
        );
      })}
    </div>
  );
}

function SingleMode({
  query, setQuery, depth, setDepth,
}: {
  query: string; setQuery: (q: string) => void; depth: "snapshot" | "balanced" | "deep"; setDepth: (d: "snapshot" | "balanced" | "deep") => void;
}) {
  const { state, run } = useCommitteeStream();
  const running = state.stage !== "idle" && state.stage !== "done" && state.stage !== "error";
  const personas = personasForDepth(depth);

  const convene = () => run(query.trim() || "Reliance", depth);
  const takeFor = (id: string) => state.takes.find((t) => t.id === id);

  return (
    <div className="space-y-6">
      <DepthSelector depth={depth} setDepth={setDepth} />

      <div className="liquid-glass flex items-center gap-2 p-2">
        <Gavel size={17} className="ml-2 shrink-0" style={{ color: "var(--brand)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !running && convene()}
          placeholder="Convene on… Reliance, Infosys, ITC, TCS…"
          className="flex-1 bg-transparent px-1 py-2 text-sm outline-none placeholder:opacity-50"
          style={{ color: "var(--fg)" }}
        />
        <motion.button whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.05 }} onClick={convene} disabled={running} className="grid h-9 w-9 place-items-center rounded-xl text-white disabled:opacity-50 shadow-lg" style={{ background: "var(--brand-gradient)" }} aria-label="Convene committee">
          <ArrowUp size={16} strokeWidth={2.5} />
        </motion.button>
      </div>

      {state.stage !== "idle" && <StageBar stage={state.stage} />}

      {state.error && (
        <div className="surface-card px-4 py-3 text-sm" style={{ color: "var(--down)", borderColor: "var(--down)" }}>{state.error}</div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {personas.map((a, i) => {
          const take = takeFor(a.id);
          const stance = STANCE[take?.stance ?? a.stance];
          const StanceIcon = STANCE_ICON[take?.stance ?? a.stance];
          return (
            <motion.div key={a.id} initial={{ opacity: 0, y: 14, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.05 * i, duration: 0.4, ease: "easeOut" }} className="surface-card card-lift p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-bold" style={{ background: `color-mix(in srgb, var(--brand) 15%, var(--glass-bg))`, color: "var(--brand)", border: "1px solid var(--glass-border)" }}>
                  {a.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold leading-tight" style={{ color: "var(--fg-strong)" }}>{a.name}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: "var(--fg-subtle)" }}>{a.role}</div>
                </div>
                <span className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0" style={{ background: stance.bg, color: stance.color }}>
                  <StanceIcon size={11} strokeWidth={2.5} /> {take ? stance.label : running ? "…" : a.stance === "bull" ? "Buy" : a.stance === "bear" ? "Avoid" : "Hold"}
                </span>
              </div>
              <p className="text-sm leading-relaxed flex-1" style={{ color: "var(--fg-muted)" }}>
                {take ? take.text : running ? <span className="skeleton block h-14 rounded-lg" /> : a.blurb}
              </p>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {state.riskFlags.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="surface-card p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold" style={{ color: "var(--warning)" }}>
              <ShieldAlert size={15} /> Risk flags
            </div>
            <ul className="space-y-1 text-sm" style={{ color: "var(--fg-muted)" }}>
              {state.riskFlags.map((f, i) => <li key={i} className="flex gap-2"><span style={{ color: "var(--warning)" }}>•</span><span>{f}</span></li>)}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state.verdict && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.4, ease: "easeOut" }} className="liquid-glass overflow-hidden">
            <div className="px-5 py-3 flex items-center gap-2" style={{ background: "var(--brand-gradient)", borderRadius: "var(--radius-lg) var(--radius-lg) 0 0" }}>
              <Gavel size={16} className="text-white" />
              <span className="text-sm font-bold text-white">Committee verdict on {state.verdict.name}</span>
            </div>
            <div className="p-5">
              <span className="flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold" style={VERDICT_COLOR[state.verdict.rating] ? { background: VERDICT_COLOR[state.verdict.rating].bg, color: VERDICT_COLOR[state.verdict.rating].color } : {}}>
                {state.verdict.rating} · {state.verdict.tally}
              </span>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{state.verdict.summary}</p>
              <p className="mt-3 text-[11px]" style={{ color: "var(--fg-faint)" }}>Sage can make mistakes. Not investment advice.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DebateMode({ depth, setDepth }: { depth: "snapshot" | "balanced" | "deep"; setDepth: (d: "snapshot" | "balanced" | "deep") => void }) {
  const [symbolA, setSymbolA] = useState("");
  const [symbolB, setSymbolB] = useState("");
  const streamA = useCommitteeStream();
  const streamB = useCommitteeStream();

  const running = [streamA.state.stage, streamB.state.stage].some((s) => s !== "idle" && s !== "done" && s !== "error");

  const convene = () => {
    void streamA.run(symbolA.trim() || "Reliance", depth);
    void streamB.run(symbolB.trim() || "Infosys", depth);
  };

  return (
    <div className="space-y-6">
      <DepthSelector depth={depth} setDepth={setDepth} />
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={symbolA} onChange={(e) => setSymbolA(e.target.value)} placeholder="Stock A — e.g. Reliance" className="liquid-glass px-4 py-2.5 text-sm outline-none" style={{ color: "var(--fg)" }} />
        <input value={symbolB} onChange={(e) => setSymbolB(e.target.value)} placeholder="Stock B — e.g. Infosys" className="liquid-glass px-4 py-2.5 text-sm outline-none" style={{ color: "var(--fg)" }} />
      </div>
      <motion.button whileTap={{ scale: 0.97 }} onClick={convene} disabled={running} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60" style={{ background: "var(--brand-gradient)" }}>
        {running ? "Debating…" : "Debate the two"}
      </motion.button>

      <div className="grid gap-4 sm:grid-cols-2">
        <DebateColumn state={streamA.state} />
        <DebateColumn state={streamB.state} />
      </div>
    </div>
  );
}

function DebateColumn({ state }: { state: ReturnType<typeof useCommitteeStream>["state"] }) {
  if (state.stage === "idle") {
    return <div className="surface-card p-5 text-center text-sm" style={{ color: "var(--fg-faint)" }}>Enter a symbol and debate.</div>;
  }
  return (
    <div className="surface-card p-4 space-y-3">
      {state.base && (
        <div className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>{state.base.name} <span style={{ color: "var(--fg-faint)" }}>{state.base.symbol}</span></div>
      )}
      {state.stage !== "done" && state.stage !== "error" && <StageBar stage={state.stage} />}
      {state.error && <p className="text-sm" style={{ color: "var(--down)" }}>{state.error}</p>}
      {state.verdict && (
        <>
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold" style={VERDICT_COLOR[state.verdict.rating] ? { background: VERDICT_COLOR[state.verdict.rating].bg, color: VERDICT_COLOR[state.verdict.rating].color } : {}}>
            {state.verdict.rating} · {state.verdict.tally}
          </span>
          <p className="text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{state.verdict.summary}</p>
        </>
      )}
      {!state.verdict && state.takes.length > 0 && (
        <p className="text-xs" style={{ color: "var(--fg-faint)" }}>{state.takes.length} analyst take{state.takes.length !== 1 ? "s" : ""} in…</p>
      )}
    </div>
  );
}
