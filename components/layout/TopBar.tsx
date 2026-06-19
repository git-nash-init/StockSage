"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Zap, Telescope, SquarePen, LineChart, Sun, Moon, MoreHorizontal, LogIn } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useUI } from "@/components/layout/ui-context";
import { useUser } from "@/lib/use-user";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function TopBar() {
  const { theme, toggle } = useTheme();
  const { mode, setMode } = useUI();
  const { user } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <header
      className="flex h-14 shrink-0 items-center gap-3 border-b px-3"
      style={{ background: "var(--topbar-bg)", borderColor: "var(--topbar-border)" }}
    >
      {/* Search */}
      <button
        className="flex h-9 min-w-0 flex-1 max-w-sm items-center gap-2 rounded-lg px-3 text-sm"
        style={{ background: "var(--topbar-search-bg)", color: "var(--fg-subtle)" }}
      >
        <Search size={16} />
        <span className="truncate">Search stocks…</span>
        <kbd
          className="ml-auto hidden rounded px-1.5 py-0.5 text-[10px] font-medium sm:block"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--fg-faint)" }}
        >
          Ctrl+K
        </kbd>
      </button>

      {/* Quick / Deep research toggle */}
      <div
        className="relative mx-auto flex items-center rounded-full p-1"
        style={{ background: "var(--topbar-search-bg)" }}
      >
        {(["quick", "deep"] as const).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors"
              style={{ color: active ? "#fff" : "var(--fg-subtle)" }}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 -z-10 rounded-full"
                  style={{ background: "var(--brand-500)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              {m === "quick" ? <Zap size={14} /> : <Telescope size={14} />}
              {m === "quick" ? "Quick" : "Deep research"}
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <IconBtn label="New chat">
          <SquarePen size={18} />
        </IconBtn>
        <IconBtn label="Advanced chart">
          <LineChart size={18} />
        </IconBtn>
        <IconBtn label="Toggle theme" onClick={toggle}>
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </IconBtn>
        {user ? (
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={handleSignOut}
            title={`Signed in as ${user.email} — click to sign out`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
            style={{ background: "var(--brand-gradient)" }}
          >
            {(user.email?.[0] ?? "U").toUpperCase()}
          </motion.button>
        ) : (
          <IconBtn label="Sign in" onClick={() => router.push("/login")}>
            <LogIn size={18} />
          </IconBtn>
        )}
        <IconBtn label="More">
          <MoreHorizontal size={18} />
        </IconBtn>
      </div>
    </header>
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
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      aria-label={label}
      className={cn("grid h-9 w-9 place-items-center rounded-lg transition-colors hover:[background:var(--topbar-search-bg)]", className)}
      style={{ color: "var(--brand)" }}
    >
      {children}
    </motion.button>
  );
}
