"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, AlertCircle, CheckCircle } from "lucide-react";
import { SageMascot } from "@/components/brand/SageMascot";
import { Logo } from "@/components/brand/Logo";
import { createClient } from "@/lib/supabase/client";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (isSignup) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setError(error.message);
      } else {
        setSuccess("Check your email to confirm your account, then log in.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
      }
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2" style={{ background: "var(--bg)" }}>
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex" style={{ background: "var(--brand-gradient)" }}>
        <Logo className="[&_span]:text-white" />
        <div className="relative z-10">
          <SageMascot size={200} className="mb-6" />
          <h2 className="text-3xl font-extrabold text-white" style={{ fontFamily: "var(--font-display)" }}>
            100% Free. Always.
          </h2>
          <p className="mt-3 max-w-sm text-white/85">
            AI stock analysis, live NSE/BSE data, and a multi-agent Investment Committee — all yours. No card,
            no trial, no catch.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-white/90">
            <li>✓ Multi-agent AI committee debates every stock</li>
            <li>✓ Live NSE/BSE data at zero cost</li>
            <li>✓ Sage chatbot 24×7 — ask any stock anything</li>
          </ul>
        </div>
        <div className="text-xs font-semibold tracking-wider text-white/70">NO CARD • NO TRIAL • NO CATCH</div>
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 -left-10 h-80 w-80 rounded-full bg-black/10" />
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
            {isSignup ? "Create your free account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
            {isSignup ? "Start researching in seconds — it's free." : "Log in to continue researching."}
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm" style={{ background: "color-mix(in srgb, var(--down) 12%, transparent)", color: "var(--down)" }}>
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm" style={{ background: "color-mix(in srgb, var(--up) 12%, transparent)", color: "var(--up)" }}>
              <CheckCircle size={16} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          <button
            onClick={handleGoogle}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--fg)" }}
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-4 flex items-center gap-3 text-xs" style={{ color: "var(--fg-faint)" }}>
            <span className="h-px flex-1" style={{ background: "var(--border)" }} /> or
            <span className="h-px flex-1" style={{ background: "var(--border)" }} />
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            <Field
              icon={<Mail size={16} />}
              type="email"
              placeholder="you@email.com"
              value={email}
              onChange={setEmail}
            />
            <Field
              icon={<Lock size={16} />}
              type="password"
              placeholder="Password"
              value={password}
              onChange={setPassword}
            />
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading || !!success}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              style={{ background: "var(--brand-gradient)" }}
            >
              {loading ? "Please wait…" : isSignup ? "Create account" : "Log in"}{" "}
              {!loading && <ArrowRight size={16} />}
            </motion.button>
          </form>

          <p className="mt-5 text-center text-sm" style={{ color: "var(--fg-muted)" }}>
            {isSignup ? "Already have an account? " : "New to StockSage? "}
            <Link href={isSignup ? "/login" : "/signup"} className="font-semibold" style={{ color: "var(--brand)" }}>
              {isSignup ? "Log in" : "Sign up free"}
            </Link>
          </p>
          <p className="mt-4 text-center text-xs" style={{ color: "var(--fg-faint)" }}>
            <Link href="/" style={{ color: "var(--fg-subtle)" }}>
              ← Back to StockSage
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div
      className="flex items-center gap-2 rounded-xl px-3"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <span style={{ color: "var(--fg-faint)" }}>{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="flex-1 bg-transparent py-2.5 text-sm outline-none"
        style={{ color: "var(--fg)" }}
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
