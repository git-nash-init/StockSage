"use client";

import { useMemo, useState } from "react";
import { inr } from "@/lib/utils";

export function GoalPlannerTab() {
  const [target, setTarget] = useState("2500000");
  const [years, setYears] = useState("10");
  const [returnPct, setReturnPct] = useState("12");

  const result = useMemo(() => {
    const fv = Number(target) || 0;
    const n = (Number(years) || 0) * 12;
    const r = (Number(returnPct) || 0) / 100 / 12;
    if (!fv || !n || r <= 0) return null;
    // Future value of an ordinary annuity (SIP), solved for the monthly payment.
    const factor = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const monthly = fv / factor;
    const invested = monthly * n;
    return { monthly, invested, gain: fv - invested };
  }, [target, years, returnPct]);

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
        Estimate the monthly SIP needed to reach a target corpus. Pure calculation — not a return guarantee.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Target corpus (₹)" value={target} onChange={setTarget} />
        <Field label="Years" value={years} onChange={setYears} />
        <Field label="Expected annual return (%)" value={returnPct} onChange={setReturnPct} />
      </div>

      {result && (
        <div className="grid grid-cols-3 gap-3 rounded-xl p-4" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
          <Stat label="Monthly SIP" value={inr(result.monthly, { decimals: 0 })} />
          <Stat label="Total invested" value={inr(result.invested, { decimals: 0 })} />
          <Stat label="Est. growth" value={inr(result.gain, { decimals: 0 })} color="var(--up)" />
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold" style={{ color: "var(--fg-faint)" }}>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ""))}
        inputMode="decimal"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }}
      />
    </label>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className="text-[10px]" style={{ color: "var(--fg-faint)" }}>{label}</div>
      <div className="font-mono text-sm font-bold" style={{ color: color ?? "var(--fg)" }}>{value}</div>
    </div>
  );
}
