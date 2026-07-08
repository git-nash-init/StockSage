"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Pencil, Check } from "lucide-react";

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export default function AccountPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          setProfile(d.profile);
          setName(d.profile.full_name ?? "");
        }
      });
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: name.trim() || null }),
    });
    setProfile((p) => (p ? { ...p, full_name: name.trim() || null } : p));
    setSaving(false);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut" }}
      className="surface-card p-5 space-y-5"
    >
      <div>
        <h1 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)", color: "var(--fg-strong)" }}>
          Account
        </h1>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>Your StockSage identity.</p>
      </div>

      {!profile ? (
        <div className="space-y-3">
          <div className="skeleton h-10 rounded-xl" />
          <div className="skeleton h-10 rounded-xl" />
        </div>
      ) : (
        <>
          <Field label="Display name">
            {editing ? (
              <div className="flex items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Add your name"
                  className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)", color: "var(--fg)" }}
                />
                <button
                  onClick={save}
                  disabled={saving}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white disabled:opacity-60"
                  style={{ background: "var(--brand-gradient)" }}
                  aria-label="Save"
                >
                  <Check size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
                  {profile.full_name || "Not set"}
                </span>
                <button onClick={() => setEditing(true)} className="flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--brand)" }}>
                  <Pencil size={12} /> Edit
                </button>
              </div>
            )}
          </Field>

          <Field label="Email">
            <span className="text-sm font-semibold" style={{ color: "var(--fg)" }}>{profile.email}</span>
          </Field>

          <Field label="Member since">
            <span className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
              {new Date(profile.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
            </span>
          </Field>

          <Field label="Plan">
            <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: "var(--up-soft)", color: "var(--up)" }}>
              FREE BETA
            </span>
          </Field>
        </>
      )}
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "var(--topbar-search-bg)", border: "1px solid var(--glass-border)" }}>
      <div className="mb-1.5 text-[11px] font-bold tracking-wide" style={{ color: "var(--fg-faint)" }}>{label.toUpperCase()}</div>
      {children}
    </div>
  );
}
