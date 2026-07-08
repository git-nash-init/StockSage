"use client";

import { createContext, useContext, useState } from "react";

export type ResearchMode = "quick" | "deep";

interface UICtx {
  mode: ResearchMode;
  setMode: (m: ResearchMode) => void;
  tickerOpen: boolean;
  setTickerOpen: (v: boolean) => void;
  /** The active chat session id, set by the chat page so TopBar can share/pin/export it. */
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
}

const Ctx = createContext<UICtx | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ResearchMode>("quick");
  const [tickerOpen, setTickerOpen] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  return (
    <Ctx.Provider value={{ mode, setMode, tickerOpen, setTickerOpen, activeSessionId, setActiveSessionId }}>{children}</Ctx.Provider>
  );
}

export function useUI() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
