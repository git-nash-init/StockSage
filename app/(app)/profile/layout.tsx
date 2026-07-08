"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Gauge, SlidersHorizontal, Bell, ShieldCheck, LogOut } from "lucide-react";
import { useUser } from "@/lib/use-user";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/profile", label: "Account", icon: User },
  { href: "/profile/usage", label: "Usage", icon: Gauge },
  { href: "/profile/preferences", label: "Preferences", icon: SlidersHorizontal },
  { href: "/profile/notifications", label: "Notifications", icon: Bell },
  { href: "/profile/security", label: "Security", icon: ShieldCheck },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useUser();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  if (!loading && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p style={{ color: "var(--fg-muted)" }}>Sign in to view your profile.</p>
        <Link href="/login" className="mt-3 inline-block rounded-xl px-4 py-2 text-sm font-semibold text-white" style={{ background: "var(--brand-gradient)" }}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6">
      <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
        {/* Left nav */}
        <div className="surface-card h-fit p-2 sm:sticky sm:top-6">
          <div className="mb-2 flex items-center gap-2 px-2 py-2">
            <span
              className="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white"
              style={{ background: "var(--brand-gradient)" }}
            >
              {(user?.email?.[0] ?? "U").toUpperCase()}
            </span>
            <span className="min-w-0 truncate text-xs" style={{ color: "var(--fg-muted)" }}>
              {user?.email ?? "…"}
            </span>
          </div>
          <nav className="space-y-0.5">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors"
                  style={{ color: active ? "var(--brand)" : "var(--fg-muted)" }}
                >
                  {active && (
                    <motion.span
                      layoutId="profile-nav-active"
                      className="absolute inset-0 -z-10 rounded-lg"
                      style={{ background: "var(--sidebar-active-bg)" }}
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={handleSignOut}
            className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors hover:[background:var(--down-soft)]"
            style={{ color: "var(--down)" }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>

        {/* Content */}
        <div>{children}</div>
      </div>
    </div>
  );
}
