"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paperclip, AtSign, Mic, ArrowUp, ArrowRight, Sparkles, Clock } from "lucide-react";
import { SageMascot } from "@/components/brand/SageMascot";
import { ResearchingStep } from "@/components/chat/ResearchingStep";
import { StockAnalysisCard } from "@/components/chat/StockAnalysisCard";
import { useUI } from "@/components/layout/ui-context";
import { useUser } from "@/lib/use-user";
import { PROMPT_SUGGESTIONS } from "@/lib/mock/stocks";
import { AI_DAILY_LIMIT } from "@/lib/ai-config";
import type { StockAnalysis } from "@/lib/types";

interface FetchResult {
  analysis?: StockAnalysis;
  text?: string;
  rateLimited?: boolean;
  resetAt?: string;
}

async function fetchAnalysis(query: string): Promise<FetchResult> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (res.status === 429) {
      const data = await res.json();
      return { rateLimited: true, resetAt: data.resetAt as string };
    }
    if (res.ok) {
      const data = await res.json();
      if (data.kind === "analysis") return { analysis: data.analysis as StockAnalysis };
      return { text: data.text as string };
    }
  } catch {
    /* fall through */
  }
  return { text: "I couldn't reach the research service just now. Please try again in a moment." };
}

interface UserMsg { id: string; role: "user"; text: string }
interface BotMsg {
  id: string;
  role: "bot";
  status: "researching" | "done" | "text" | "rate_limited";
  query: string;
  seconds: number;
  analysis?: StockAnalysis;
  text?: string;
  resetAt?: string;
}
type Msg = UserMsg | BotMsg;

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [freeLeft, setFreeLeft] = useState(3);        // anon soft-gate (client-side)
  const [aiLeft, setAiLeft] = useState<number | null>(null); // logged-in server gate
  const { mode } = useUI();
  const { user, loading: userLoading } = useUser();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch server-side usage for logged-in users
  useEffect(() => {
    if (!user) return;
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d) => { if (d.authenticated) setAiLeft(d.remaining as number); })
      .catch(() => {});
  }, [user]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userId = crypto.randomUUID();
    const botId = crypto.randomUUID();
    const seconds = +(3 + Math.random() * 18).toFixed(2);

    setMessages((m) => [
      ...m,
      { id: userId, role: "user", text: trimmed },
      { id: botId, role: "bot", status: "researching", query: trimmed, seconds },
    ]);
    setInput("");
    if (!user) setFreeLeft((n) => Math.max(0, n - 1));

    const minDelay = mode === "deep" ? 2200 : 1200;
    const started = Date.now();
    void (async () => {
      const result = await fetchAnalysis(trimmed);
      const wait = Math.max(0, minDelay - (Date.now() - started));
      setTimeout(() => {
        const elapsed = +((Date.now() - started) / 1000).toFixed(2);
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId
              ? {
                  ...(msg as BotMsg),
                  status: result.rateLimited
                    ? "rate_limited"
                    : result.analysis
                      ? "done"
                      : "text",
                  analysis: result.analysis,
                  text: result.text,
                  resetAt: result.resetAt,
                  seconds: elapsed,
                }
              : msg,
          ),
        );
        if (result.rateLimited) {
          setAiLeft(0);
        } else if (user && aiLeft !== null) {
          setAiLeft((n) => Math.max(0, (n ?? AI_DAILY_LIMIT) - 1));
        }
        requestAnimationFrame(() =>
          scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
        );
      }, wait);
    })();

    requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
    );
  };

  const empty = messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        {empty ? (
          <EmptyState onPick={send} />
        ) : (
          <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <div
                    className="max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm font-medium text-white"
                    style={{ background: "var(--brand-gradient)" }}
                  >
                    {m.text}
                  </div>
                </div>
              ) : (
                <BotBubble key={m.id} msg={m} />
              ),
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 px-4 pb-4">
        <div className="mx-auto w-full max-w-3xl">
          <Composer value={input} onChange={setInput} onSend={() => send(input)} />
          {!empty && !userLoading && (
            <p className="mt-2 text-center text-xs" style={{ color: "var(--fg-faint)" }}>
              {user ? (
                aiLeft !== null && aiLeft <= 2 ? (
                  <>
                    <span style={{ color: aiLeft === 0 ? "var(--down)" : "var(--warning)" }}>
                      {aiLeft === 0
                        ? "Daily AI limit reached."
                        : `${aiLeft} of ${AI_DAILY_LIMIT} AI messages left today.`}
                    </span>
                    {aiLeft === 0 && " Resets in 24 h."}
                  </>
                ) : (
                  <>Sage can make mistakes. Not investment advice.</>
                )
              ) : freeLeft > 0 ? (
                <>
                  <span style={{ color: "var(--warning)" }}>
                    {freeLeft} free message{freeLeft !== 1 ? "s" : ""} left
                  </span>{" "}
                  —{" "}
                  <a href="/signup" className="font-semibold underline" style={{ color: "var(--brand)" }}>
                    sign up free
                  </a>{" "}
                  for more.
                </>
              ) : (
                <>
                  <a href="/signup" className="font-semibold" style={{ color: "var(--brand)" }}>
                    Sign up free
                  </a>{" "}
                  to keep chatting with Sage — it&apos;s free, always.
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function BotBubble({ msg }: { msg: BotMsg }) {
  if (msg.status === "rate_limited") {
    const resetTime = msg.resetAt ? new Date(msg.resetAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
    return (
      <div
        className="surface-card flex items-start gap-3 px-4 py-3 text-sm"
        style={{ color: "var(--fg-muted)", borderColor: "var(--warning)" }}
      >
        <Clock size={16} className="mt-0.5 shrink-0" style={{ color: "var(--warning)" }} />
        <span>
          You&apos;ve used all {AI_DAILY_LIMIT} AI messages for today.
          {resetTime && <> Your limit resets at <strong>{resetTime}</strong>.</>}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {msg.status === "researching" ? (
        <div
          className="surface-card flex items-center gap-3 px-4 py-3"
          style={{ background: "var(--brand-gradient)" }}
        >
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-2 w-2 rounded-full bg-white"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
              />
            ))}
          </span>
          <span className="text-sm font-semibold text-white">Researching {msg.query}…</span>
        </div>
      ) : (
        <AnimatePresence>
          {msg.analysis && (
            <>
              <ResearchingStep
                name={msg.analysis.name}
                seconds={msg.seconds}
                sources={msg.analysis.sources}
              />
              <StockAnalysisCard a={msg.analysis} />
            </>
          )}
          {msg.text && (
            <div className="surface-card px-4 py-3 text-sm" style={{ color: "var(--fg-muted)" }}>
              {msg.text}
            </div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-4 py-10 text-center">
      <SageMascot size={170} />
      <h1
        className="mt-3 text-3xl font-extrabold"
        style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}
      >
        Hi, I&apos;m <span style={{ color: "var(--brand)" }}>Sage.</span>
      </h1>
      <p className="mt-1 text-lg" style={{ color: "var(--fg-muted)" }}>
        What can I help you research today?
      </p>

      <div className="mt-7 grid w-full gap-2.5 sm:grid-cols-2">
        {PROMPT_SUGGESTIONS.map((p) => (
          <motion.button
            key={p.text}
            whileTap={{ scale: 0.97 }}
            onClick={() => onPick(p.q)}
            className="surface-card flex items-center gap-3 px-3.5 py-3 text-left text-sm"
          >
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base"
              style={{ background: "var(--surface-2)" }}
            >
              {p.icon}
            </span>
            <span className="font-medium" style={{ color: "var(--fg)" }}>
              {p.text}
            </span>
          </motion.button>
        ))}
      </div>

      <a
        href="/prompts"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold"
        style={{ color: "var(--brand)" }}
      >
        <Sparkles size={15} /> Browse all prompts <ArrowRight size={15} />
      </a>
    </div>
  );
}

function Composer({
  value,
  onChange,
  onSend,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="surface-card flex items-end gap-2 p-2" style={{ borderRadius: 18 }}>
      <div className="flex items-center gap-0.5 pb-1 pl-1">
        <ComposerIcon label="Attach portfolio CSV">
          <Paperclip size={18} />
        </ComposerIcon>
        <ComposerIcon label="Mention a stock">
          <AtSign size={18} />
        </ComposerIcon>
        <ComposerIcon label="Voice input">
          <Mic size={18} />
        </ComposerIcon>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        rows={1}
        placeholder="Ask StockSage anything about stocks…"
        className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-sm outline-none"
        style={{ color: "var(--fg)" }}
      />
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onSend}
        aria-label="Send message"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
        style={{ background: "var(--brand-gradient)" }}
      >
        <ArrowUp size={18} strokeWidth={2.5} />
      </motion.button>
    </div>
  );
}

function ComposerIcon({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-lg transition-colors hover:[background:var(--surface-2)]"
      style={{ color: "var(--fg-subtle)" }}
    >
      {children}
    </motion.button>
  );
}
