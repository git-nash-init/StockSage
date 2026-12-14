"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Zap, Telescope, SquarePen, LineChart, Sun, Moon, LogIn, History, Trash2,
  Pin, PinOff, MoreHorizontal, Share2, FileDown, Check,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useUI } from "@/components/layout/ui-context";
import { useUser } from "@/lib/use-user";
import { isDemo } from "@/lib/demo";
import { cn } from "@/lib/utils";
import { StockSearchModal } from "@/components/layout/StockSearchModal";

interface ChatSession {
  id: string;
  title: string | null;
  updated_at: string;
  pinned: boolean;
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function TopBar() {
  const { theme, toggle } = useTheme();
  const { mode, setMode, activeSessionId } = useUI();
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const isChat = pathname === "/";

  const [historyOpen, setHistoryOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [moreOpen, setMoreOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pinned, setPinned] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!historyOpen || !user) return;
    fetch("/api/chat-sessions")
      .then((r) => r.json())
      .then((d) => setSessions(d.sessions ?? []))
      .catch(() => {});
  }, [historyOpen, user]);

  useEffect(() => {
    if (!activeSessionId) { setPinned(false); return; }
    fetch("/api/chat-sessions")
      .then((r) => r.json())
      .then((d) => setPinned(!!(d.sessions ?? []).find((s: ChatSession) => s.id === activeSessionId)?.pinned))
      .catch(() => {});
  }, [activeSessionId]);

  useEffect(() => {
    if (!historyOpen && !moreOpen) return;
    const onClick = (e: MouseEvent) => {
      if (historyOpen && panelRef.current && !panelRef.current.contains(e.target as Node)) setHistoryOpen(false);
      if (moreOpen && moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [historyOpen, moreOpen]);

  const openSession = (id: string) => {
    setHistoryOpen(false);
    router.push(`/?session=${id}`);
  };

  const deleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((s) => s.filter((x) => x.id !== id));
    await fetch(`/api/chat-sessions/${id}`, { method: "DELETE" }).catch(() => {});
  };

  const togglePinInList = async (id: string, current: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((s) => s.map((x) => (x.id === id ? { ...x, pinned: !current } : x)));
    await fetch(`/api/chat-sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !current }),
    }).catch(() => {});
  };

  const shareSession = async () => {
    if (!activeSessionId) return;
    const url = `${window.location.origin}/?session=${activeSessionId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard unavailable */ }
  };

  const exportPdf = () => {
    setMoreOpen(false);
    window.print();
  };

  const toggleActivePin = async () => {
    if (!activeSessionId) return;
    setPinned((v) => !v);
    await fetch(`/api/chat-sessions/${activeSessionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !pinned }),
    }).catch(() => {});
  };

  return (
    <header
      className="flex h-14 shrink-0 items-center gap-2 px-3 relative"
      style={{
        background:           "var(--topbar-bg)",
        backdropFilter:       "blur(24px) saturate(200%)",
        WebkitBackdropFilter: "blur(24px) saturate(200%)",
        borderBottom:         "1px solid var(--topbar-border)",
        boxShadow:            "0 4px 20px rgba(0,0,0,0.05)",
        zIndex:               9,
      }}
    >
      {/* Bottom refraction line */}
      <span
        aria-hidden="true"
        style={{
          position:       "absolute",
          bottom:         0,
          left:           0,
          right:          0,
          height:         "1px",
          background:     "linear-gradient(90deg, transparent, var(--glass-highlight), transparent)",
          pointerEvents:  "none",
          opacity:        0.5,
        }}
      />

      {/* Search */}
      <button
        onClick={() => setSearchOpen(true)}
        aria-label="Search stocks"
        className="flex h-9 min-w-0 flex-1 max-w-xs items-center gap-2 rounded-xl px-3 text-sm transition-colors hover:brightness-105"
        style={{
          background: "var(--topbar-search-bg)",
          border:     "1px solid var(--glass-border)",
          color:      "var(--fg-subtle)",
        }}
      >
        <Search size={15} />
        <span className="truncate">Search stocks…</span>
        <kbd
          className="ml-auto hidden rounded-md px-1.5 py-0.5 text-[10px] font-medium sm:block"
          style={{
            background: "var(--glass-bg-subtle)",
            border:     "1px solid var(--glass-border)",
            color:      "var(--fg-faint)",
          }}
        >
          ⌘K
        </kbd>
      </button>

      {/* Quick / Deep toggle */}
      <div
        className="relative hidden sm:flex items-center rounded-full p-1"
        style={{
          background: "var(--topbar-search-bg)",
          border:     "1px solid var(--glass-border)",
        }}
      >
        {(["quick", "deep"] as const).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors"
              style={{ color: active ? "#fff" : "var(--fg-subtle)" }}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 -z-10 rounded-full"
                  style={{ background: "var(--brand-gradient)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              {m === "quick" ? <Zap size={13} /> : <Telescope size={13} />}
              {m === "quick" ? "Quick" : "Deep"}
            </button>
          );
        })}
      </div>

      {isDemo && (
        <span
          className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{
            background: "var(--glass-bg-subtle)",
            border:     "1px solid var(--glass-border)",
            color:      "var(--fg-subtle)",
          }}
          title="Sample account and sample data. Nothing you do here is saved."
        >
          Demo data
        </span>
      )}

      {/* Actions */}
      <div className="flex items-center gap-0.5">
        <IconBtn label="New chat" onClick={() => router.push("/")}>
          <SquarePen size={17} />
        </IconBtn>

        {isChat && user && (
          <div className="relative" ref={panelRef}>
            <IconBtn label="Chat history" onClick={() => setHistoryOpen((v) => !v)}>
              <History size={17} />
            </IconBtn>
            <AnimatePresence>
              {historyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="liquid-glass absolute right-0 top-11 z-50 w-72 max-h-96 overflow-y-auto p-2"
                >
                  <div className="px-2 py-1.5 text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-faint)" }}>
                    CHAT HISTORY
                  </div>
                  {sessions.length === 0 ? (
                    <p className="px-2 py-4 text-center text-xs" style={{ color: "var(--fg-faint)" }}>
                      No chat history yet.
                    </p>
                  ) : (
                    sessions.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => openSession(s.id)}
                        className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:[background:var(--topbar-search-bg)]"
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          {s.pinned && <Pin size={11} style={{ color: "var(--brand)" }} className="shrink-0" />}
                          <span className="min-w-0 truncate" style={{ color: "var(--fg)" }}>{s.title || "Untitled chat"}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <span className="text-[10px]" style={{ color: "var(--fg-faint)" }}>{relativeTime(s.updated_at)}</span>
                          <span
                            role="button"
                            onClick={(e) => togglePinInList(s.id, s.pinned, e)}
                            className="rounded-md p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:[background:var(--topbar-search-bg)]"
                            style={{ color: s.pinned ? "var(--brand)" : "var(--fg-faint)" }}
                          >
                            {s.pinned ? <PinOff size={12} /> : <Pin size={12} />}
                          </span>
                          <span
                            role="button"
                            onClick={(e) => deleteSession(s.id, e)}
                            className="rounded-md p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:[background:var(--down-soft)]"
                            style={{ color: "var(--fg-faint)" }}
                          >
                            <Trash2 size={12} />
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {isChat && user && activeSessionId && (
          <div className="relative" ref={moreRef}>
            <IconBtn label="More" onClick={() => setMoreOpen((v) => !v)}>
              <MoreHorizontal size={17} />
            </IconBtn>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="liquid-glass absolute right-0 top-11 z-50 w-48 overflow-hidden p-1.5"
                >
                  <MenuItem icon={copied ? <Check size={14} /> : <Share2 size={14} />} label={copied ? "Link copied!" : "Share chat"} onClick={shareSession} />
                  <MenuItem icon={<FileDown size={14} />} label="Export as PDF" onClick={exportPdf} />
                  <MenuItem icon={pinned ? <PinOff size={14} /> : <Pin size={14} />} label={pinned ? "Unpin chat" : "Pin chat"} onClick={() => { toggleActivePin(); setMoreOpen(false); }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <IconBtn label="Advanced chart" onClick={() => router.push("/chart")}>
          <LineChart size={17} />
        </IconBtn>
        <IconBtn label="Toggle theme" onClick={toggle}>
          <motion.span
            key={theme}
            initial={{ rotate: -30, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </motion.span>
        </IconBtn>

        {user ? (
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => router.push("/profile")}
            title={`Signed in as ${user.email}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white"
            style={{ background: "var(--brand-gradient)" }}
          >
            {(user.email?.[0] ?? "U").toUpperCase()}
          </motion.button>
        ) : (
          <IconBtn label="Sign in" onClick={() => router.push("/login")}>
            <LogIn size={17} />
          </IconBtn>
        )}
      </div>

      <StockSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

function MenuItem({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:[background:var(--topbar-search-bg)]"
      style={{ color: "var(--fg)" }}
    >
      {icon} {label}
    </button>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      aria-label={label}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-xl transition-colors hover:[background:var(--topbar-search-bg)]",
        className,
      )}
      style={{ color: "var(--fg-subtle)" }}
    >
      {children}
    </motion.button>
  );
}
