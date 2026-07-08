"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Paperclip, AtSign, Mic, ArrowUp, ArrowRight, Sparkles, Clock } from "lucide-react";
import { SageMascot } from "@/components/brand/SageMascot";
import { ResearchingStep } from "@/components/chat/ResearchingStep";
import { StockAnalysisCard } from "@/components/chat/StockAnalysisCard";
import { useUI } from "@/components/layout/ui-context";
import { useLang } from "@/lib/i18n/LanguageProvider";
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

/** Shape persisted to the `messages` table content column. */
interface StoredMsg {
  role: "user" | "bot";
  text?: string;
  analysis?: StockAnalysis;
  status?: BotMsg["status"];
}

export default function ChatbotPage() {
  return (
    <Suspense fallback={<div className="flex h-full items-center justify-center" style={{ color: "var(--fg-faint)" }}>Loading…</div>}>
      <ChatbotInner />
    </Suspense>
  );
}

function ChatbotInner() {
  const [messages, setMessages]   = useState<Msg[]>([]);
  const [input, setInput]         = useState("");
  const [freeLeft, setFreeLeft]   = useState(3);
  const [aiLeft, setAiLeft]       = useState<number | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { mode, setActiveSessionId } = useUI();
  const { t } = useLang();
  const { user, loading: userLoading } = useUser();
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const loadedSessionRef = useRef<string | null>(null);

  // Publish the active session so TopBar can share/pin/export it.
  useEffect(() => {
    setActiveSessionId(sessionId);
    return () => setActiveSessionId(null);
  }, [sessionId, setActiveSessionId]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d) => { if (d.authenticated) setAiLeft(d.remaining as number); })
      .catch(() => {});
  }, [user]);

  const persistMessage = useCallback(
    (sid: string, role: "user" | "bot", stored: Omit<StoredMsg, "role">) => {
      if (!user) return;
      fetch(`/api/chat-sessions/${sid}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, content: stored }),
      }).catch(() => {});
    },
    [user],
  );

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const userId = crypto.randomUUID();
      const botId  = crypto.randomUUID();
      const seconds = +(3 + Math.random() * 18).toFixed(2);

      setMessages((m) => [
        ...m,
        { id: userId, role: "user", text: trimmed },
        { id: botId, role: "bot", status: "researching", query: trimmed, seconds },
      ]);
      setInput("");
      if (!user) setFreeLeft((n) => Math.max(0, n - 1));

      // Lazily create + persist a chat session for signed-in users.
      void (async () => {
        let sid = sessionId;
        if (user && !sid) {
          try {
            const res = await fetch("/api/chat-sessions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title: trimmed.slice(0, 60) }),
            });
            if (res.ok) {
              const { session } = await res.json();
              sid = session.id;
              setSessionId(sid);
              loadedSessionRef.current = sid; // we created it locally — don't re-fetch and clobber state
              router.replace(`/?session=${sid}`, { scroll: false });
            }
          } catch { /* ignore */ }
        }
        if (sid) persistMessage(sid, "user", { text: trimmed });
      })();

      const minDelay = mode === "deep" ? 2200 : 1200;
      const started  = Date.now();
      void (async () => {
        const result = await fetchAnalysis(trimmed);
        const wait   = Math.max(0, minDelay - (Date.now() - started));
        setTimeout(() => {
          const elapsed = +((Date.now() - started) / 1000).toFixed(2);
          const status: BotMsg["status"] = result.rateLimited ? "rate_limited" : result.analysis ? "done" : "text";
          setMessages((m) =>
            m.map((msg) =>
              msg.id === botId
                ? {
                    ...(msg as BotMsg),
                    status,
                    analysis: result.analysis,
                    text:     result.text,
                    resetAt:  result.resetAt,
                    seconds:  elapsed,
                  }
                : msg,
            ),
          );
          if (result.rateLimited) {
            setAiLeft(0);
          } else if (user && aiLeft !== null) {
            setAiLeft((n) => Math.max(0, (n ?? AI_DAILY_LIMIT) - 1));
          }
          if (sessionId) persistMessage(sessionId, "bot", { status, text: result.text, analysis: result.analysis });
          requestAnimationFrame(() =>
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
          );
        }, wait);
      })();

      requestAnimationFrame(() =>
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
      );
    },
    [user, sessionId, mode, aiLeft, persistMessage, router],
  );

  // Load a persisted session (?session=) or prefill+send (?q=) from prompts/stock pages.
  useEffect(() => {
    const sid = searchParams.get("session");
    const pre = searchParams.get("q");

    if (sid) {
      if (loadedSessionRef.current === sid) return;
      loadedSessionRef.current = sid;
      setSessionId(sid);
      fetch(`/api/chat-sessions/${sid}`)
        .then((r) => (r.ok ? r.json() : { messages: [] }))
        .then((d) => {
          const rows = (d.messages ?? []) as { id: string; role: "user" | "bot"; content: StoredMsg }[];
          setMessages(
            rows.map((row) =>
              row.role === "user"
                ? { id: row.id, role: "user", text: row.content.text ?? "" }
                : {
                    id: row.id,
                    role: "bot",
                    status: row.content.status ?? "text",
                    query: "",
                    seconds: 0,
                    text: row.content.text,
                    analysis: row.content.analysis,
                  },
            ),
          );
        })
        .catch(() => {});
      return;
    }

    if (pre && loadedSessionRef.current !== `q:${pre}`) {
      loadedSessionRef.current = `q:${pre}`;
      send(pre);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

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
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="flex justify-end"
                >
                  <div
                    className="max-w-[82%] rounded-2xl rounded-tr-md px-4 py-2.5 text-sm font-medium text-white shadow-lg"
                    style={{ background: "var(--brand-gradient)" }}
                  >
                    {m.text}
                  </div>
                </motion.div>
              ) : (
                <BotBubble key={m.id} msg={m} />
              ),
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 px-4 pb-4 pt-2">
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
                  <>{t("disclaimer")}</>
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
    const resetTime = msg.resetAt
      ? new Date(msg.resetAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card flex items-start gap-3 px-4 py-3 text-sm"
        style={{ borderColor: "var(--warning)", color: "var(--fg-muted)" }}
      >
        <Clock size={16} className="mt-0.5 shrink-0" style={{ color: "var(--warning)" }} />
        <span>
          You&apos;ve used all {AI_DAILY_LIMIT} AI messages for today.
          {resetTime && <> Your limit resets at <strong>{resetTime}</strong>.</>}
        </span>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      {msg.status === "researching" ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass flex items-center gap-3 px-4 py-3"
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
        </motion.div>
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
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="surface-card px-4 py-3 text-sm"
              style={{ color: "var(--fg-muted)" }}
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  const { t } = useLang();
  return (
    <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-4 py-10 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="animate-float"
      >
        <SageMascot size={160} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
      >
        <h1
          className="mt-4 text-3xl font-extrabold"
          style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}
        >
          {t("greeting")}{" "}
          <span className="text-gradient">Sage.</span>
        </h1>
        <p className="mt-1.5 text-base" style={{ color: "var(--fg-muted)" }}>
          {t("greeting_sub")}
        </p>
      </motion.div>

      {/* Prompt suggestion bento */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28, duration: 0.5, ease: "easeOut" }}
        className="mt-8 grid w-full gap-3 sm:grid-cols-2"
      >
        {PROMPT_SUGGESTIONS.map((p, i) => (
          <motion.button
            key={p.text}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32 + i * 0.06, duration: 0.4, ease: "easeOut" }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onPick(p.q)}
            className="surface-card card-lift flex items-center gap-3.5 px-4 py-3.5 text-left group"
          >
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-base"
              style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}
            >
              {p.icon}
            </span>
            <div className="min-w-0">
              <span className="block text-sm font-semibold" style={{ color: "var(--fg)" }}>
                {p.text}
              </span>
              <span className="block text-[11px] mt-0.5" style={{ color: "var(--fg-faint)" }}>
                Tap to ask Sage →
              </span>
            </div>
          </motion.button>
        ))}
      </motion.div>

      <motion.a
        href="/prompts"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold"
        style={{ color: "var(--brand)" }}
      >
        <Sparkles size={14} /> Browse all prompts <ArrowRight size={14} />
      </motion.a>
    </div>
  );
}

interface SymbolHit { symbol: string; name: string; exchange?: string }

function Composer({
  value,
  onChange,
  onSend,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
}) {
  const { t } = useLang();
  const [mentionResults, setMentionResults] = useState<SymbolHit[]>([]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const w = window as unknown as { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown };
    setVoiceSupported(!!(w.webkitSpeechRecognition || w.SpeechRecognition));
  }, []);

  // Detect an in-progress @mention (text after the last "@" with no space yet).
  const mentionMatch = value.match(/@([A-Za-z]{1,15})$/);
  useEffect(() => {
    if (!mentionMatch) { setMentionOpen(false); return; }
    const q = mentionMatch[1];
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d) => { setMentionResults(d.results ?? []); setMentionOpen((d.results ?? []).length > 0); })
        .catch(() => setMentionOpen(false));
    }, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const pickMention = (hit: SymbolHit) => {
    onChange(value.replace(/@([A-Za-z]{1,15})$/, `@${hit.symbol} `));
    setMentionOpen(false);
    textareaRef.current?.focus();
  };

  const toggleVoice = () => {
    if (!voiceSupported) return;
    if (listening) { recognitionRef.current?.stop(); return; }
    const w = window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike; SpeechRecognition?: new () => SpeechRecognitionLike };
    const Ctor = w.webkitSpeechRecognition ?? w.SpeechRecognition;
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript;
      onChange((value ? value + " " : "") + transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const onFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      onChange((value ? value + " " : "") + `[${file.name} isn't a CSV — attach a portfolio export]`);
      return;
    }
    const text = await file.text();
    const rows = text.trim().split(/\r?\n/).slice(1).filter(Boolean);
    onChange(`I've attached my portfolio (${file.name}, ${rows.length} holding${rows.length !== 1 ? "s" : ""}). Can you review it?`);
    textareaRef.current?.focus();
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {mentionOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
            className="liquid-glass absolute bottom-full left-2 mb-2 w-64 overflow-hidden"
          >
            {mentionResults.slice(0, 6).map((hit) => (
              <button
                key={hit.symbol}
                onClick={() => pickMention(hit)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:[background:var(--topbar-search-bg)]"
              >
                <span className="font-semibold" style={{ color: "var(--fg)" }}>{hit.symbol}</span>
                <span className="truncate text-xs" style={{ color: "var(--fg-faint)" }}>{hit.name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="liquid-glass flex items-end gap-2 p-2">
        <div className="flex items-center gap-0.5 pb-1 pl-1">
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          <ComposerIcon label="Attach portfolio CSV" onClick={() => fileInputRef.current?.click()}>
            <Paperclip size={17} />
          </ComposerIcon>
          <ComposerIcon label="Mention a stock" onClick={() => { onChange(value + "@"); textareaRef.current?.focus(); }}>
            <AtSign size={17} />
          </ComposerIcon>
          <ComposerIcon
            label={voiceSupported ? "Voice input" : "Voice input not supported in this browser"}
            onClick={toggleVoice}
            active={listening}
          >
            <Mic size={17} />
          </ComposerIcon>
        </div>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !mentionOpen) {
              e.preventDefault();
              onSend();
            }
          }}
          rows={1}
          placeholder={t("composer_placeholder")}
          className="max-h-36 min-h-[42px] flex-1 resize-none bg-transparent py-2.5 text-sm outline-none placeholder:opacity-60"
          style={{ color: "var(--fg)" }}
        />
        <motion.button
          whileTap={{ scale: 0.88 }}
          whileHover={{ scale: 1.05 }}
          onClick={onSend}
          aria-label="Send message"
          disabled={!value.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
          style={{ background: "var(--brand-gradient)" }}
        >
          <ArrowUp size={17} strokeWidth={2.5} />
        </motion.button>
      </div>
    </div>
  );
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } }; length: number } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function ComposerIcon({ children, label, onClick, active }: { children: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-lg transition-colors hover:[background:var(--topbar-search-bg)]"
      style={{ color: active ? "var(--down)" : "var(--fg-subtle)", background: active ? "var(--down-soft)" : undefined }}
    >
      {children}
    </motion.button>
  );
}
