"use client";

import { useCallback, useRef, useState } from "react";

export type CommitteeStage = "idle" | "research" | "debate" | "risk" | "summary" | "done" | "error";

export interface CommitteeTake { id: string; stance: "bull" | "bear" | "neutral"; text: string }
export interface CommitteeVerdict { name: string; symbol: string; rating: "BUY" | "HOLD" | "AVOID"; tally: string; summary: string }
export interface CommitteeBase { name: string; symbol: string; price: number; changePct: number }

export interface CommitteeState {
  stage: CommitteeStage;
  base: CommitteeBase | null;
  takes: CommitteeTake[];
  riskFlags: string[];
  verdict: CommitteeVerdict | null;
  error: string | null;
  rateLimited: boolean;
}

const INITIAL: CommitteeState = { stage: "idle", base: null, takes: [], riskFlags: [], verdict: null, error: null, rateLimited: false };

/** Consumes the SSE stream from POST /api/committee/stream (fetch-based, since EventSource can't POST). */
export function useCommitteeStream() {
  const [state, setState] = useState<CommitteeState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (symbol: string, depth: "snapshot" | "balanced" | "deep") => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ ...INITIAL, stage: "research" });

    try {
      const res = await fetch("/api/committee/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, depth }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        setState((s) => ({ ...s, stage: "error", rateLimited: true, error: "Daily AI limit reached." }));
        return;
      }
      if (!res.ok || !res.body) {
        setState((s) => ({ ...s, stage: "error", error: "Couldn't reach the committee service." }));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          const eventMatch = chunk.match(/^event: (.+)$/m);
          const dataMatch = chunk.match(/^data: (.+)$/m);
          if (!eventMatch || !dataMatch) continue;
          const event = eventMatch[1];
          let data: unknown;
          try { data = JSON.parse(dataMatch[1]); } catch { continue; }

          setState((s) => {
            switch (event) {
              case "stage":
                return { ...s, stage: (data as { stage: CommitteeStage }).stage };
              case "base":
                return { ...s, base: data as CommitteeBase };
              case "take":
                return { ...s, takes: [...s.takes, data as CommitteeTake] };
              case "risk":
                return { ...s, riskFlags: (data as { flags: string[] }).flags };
              case "verdict":
                return { ...s, verdict: data as CommitteeVerdict };
              case "error":
                return { ...s, stage: "error", error: (data as { message: string }).message };
              case "done":
                return { ...s, stage: "done" };
              default:
                return s;
            }
          });
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setState((s) => ({ ...s, stage: "error", error: "Connection lost. Please try again." }));
      }
    }
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return { state, run, reset };
}
