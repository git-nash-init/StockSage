"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, KeyRound, AlertCircle, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/use-user";

export default function SecurityPage() {
  const { user } = useUser();
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const sendReset = async () => {
    if (!user?.email) return;
    setSending(true);
    setMsg(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    setMsg(error ? { type: "err", text: error.message } : { type: "ok", text: "Password reset email sent." });
    setSending(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut" }}
      className="surface-card p-5 space-y-5"
    >
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} style={{ color: "var(--brand)" }} />
        <h1 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Security
        </h1>
      </div>

      <div className="rounded-xl p-4" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--fg-strong)" }}>
          <KeyRound size={15} /> Password
        </div>
        <p className="mt-1 text-[12px]" style={{ color: "var(--fg-muted)" }}>
          Send a password-reset link to {user?.email ?? "your email"}.
        </p>
        <button
          onClick={sendReset}
          disabled={sending}
          className="mt-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60"
          style={{ background: "var(--brand-gradient)" }}
        >
          {sending ? "Sending…" : "Send reset link"}
        </button>
        {msg && (
          <div
            className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs"
            style={{
              background: msg.type === "ok" ? "var(--up-soft)" : "var(--down-soft)",
              color: msg.type === "ok" ? "var(--up)" : "var(--down)",
            }}
          >
            {msg.type === "ok" ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
            {msg.text}
          </div>
        )}
      </div>

      <div className="rounded-xl p-4 text-[12px]" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg-faint)" }}>
        Two-factor authentication and active-session management are coming soon.
      </div>
    </motion.div>
  );
}
