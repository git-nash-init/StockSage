"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Wrench, GitCompareArrows, HeartPulse, Target, History } from "lucide-react";
import { CompareTab } from "./CompareTab";
import { PortfolioHealthTab } from "./PortfolioHealthTab";
import { GoalPlannerTab } from "./GoalPlannerTab";
import { VerdictHistoryTab } from "./VerdictHistoryTab";

const TABS = [
  { id: "compare", label: "Compare", icon: GitCompareArrows },
  { id: "health", label: "Portfolio Health", icon: HeartPulse },
  { id: "goal", label: "Goal Planner", icon: Target },
  { id: "history", label: "Verdict History", icon: History },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ToolkitPanel() {
  const [tab, setTab] = useState<TabId>("compare");

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} className="surface-card overflow-hidden">
      <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "var(--glass-border)" }}>
        <Wrench size={15} style={{ color: "var(--brand)" }} />
        <span className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Investment Toolkit</span>
      </div>
      <div className="no-scrollbar flex gap-1 overflow-x-auto p-2" style={{ borderBottom: "1px solid var(--glass-border)" }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="relative flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{ color: active ? "#fff" : "var(--fg-subtle)" }}
            >
              {active && (
                <motion.span layoutId="toolkit-tab" className="absolute inset-0 -z-10 rounded-lg" style={{ background: "var(--brand-gradient)" }} transition={{ type: "spring", stiffness: 500, damping: 38 }} />
              )}
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>
      <div className="p-4">
        {tab === "compare" && <CompareTab />}
        {tab === "health" && <PortfolioHealthTab />}
        {tab === "goal" && <GoalPlannerTab />}
        {tab === "history" && <VerdictHistoryTab />}
      </div>
    </motion.div>
  );
}
