"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal, Check } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useLang } from "@/lib/i18n/LanguageProvider";
import { LANGUAGES } from "@/lib/i18n/dictionary";

export default function PreferencesPage() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useLang();
  const [whatsapp, setWhatsapp] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut" }}
      className="surface-card p-5 space-y-6"
    >
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={18} style={{ color: "var(--brand)" }} />
        <h1 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Preferences
        </h1>
      </div>

      <div>
        <div className="mb-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Theme</div>
        <div className="flex gap-2">
          {(["dark", "light"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className="rounded-xl px-3 py-2 text-sm font-semibold capitalize transition-colors"
              style={{
                background: theme === t ? "var(--brand-gradient)" : "var(--topbar-search-bg)",
                color: theme === t ? "#fff" : "var(--fg-muted)",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>Language</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className="relative rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors"
              style={{
                background: lang === l.code ? "var(--brand-gradient)" : "var(--topbar-search-bg)",
                color: lang === l.code ? "#fff" : "var(--fg-muted)",
                border: "1px solid var(--glass-border)",
              }}
            >
              {lang === l.code && <Check size={12} className="absolute right-1.5 top-1.5" />}
              {l.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px]" style={{ color: "var(--fg-faint)" }}>
          Navigation and the chat composer switch instantly. Sage&apos;s AI responses are still English-only for now.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl p-3" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
        <div>
          <div className="text-sm font-bold" style={{ color: "var(--fg-strong)" }}>WhatsApp updates</div>
          <div className="text-[11px]" style={{ color: "var(--fg-faint)" }}>Get market alerts on WhatsApp (coming soon)</div>
        </div>
        <button
          onClick={() => setWhatsapp((v) => !v)}
          className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
          style={{ background: whatsapp ? "var(--brand)" : "var(--border)" }}
          aria-label="Toggle WhatsApp updates"
        >
          <motion.span
            className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
            animate={{ x: whatsapp ? 22 : 2 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </button>
      </div>
    </motion.div>
  );
}
