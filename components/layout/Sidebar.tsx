"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  MessagesSquare,
  Compass,
  Users,
  Briefcase,
  LineChart,
  BarChart3,
  Rocket,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SageGlyph } from "@/components/brand/SageMascot";
import { useLang } from "@/lib/i18n/LanguageProvider";

const NAV = [
  { href: "/",          key: "nav_chatbot",  icon: MessagesSquare },
  { href: "/dashboard", key: "nav_dashboard", icon: Compass },
  { href: "/agents",    key: "nav_agents",    icon: Users },
  { href: "/portfolio", key: "nav_portfolio", icon: Briefcase },
  { href: "/chart",     key: "nav_chart",     icon: LineChart },
  { href: "/deep-dive", key: "nav_deepdive",  icon: BarChart3 },
  { href: "/discover",  key: "nav_discover",  icon: Rocket },
];

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useLang();

  return (
    <aside
      className="hidden md:flex w-[68px] shrink-0 flex-col items-center gap-1 py-3 relative"
      style={{
        background:             "var(--sidebar-bg)",
        backdropFilter:         "blur(24px) saturate(200%)",
        WebkitBackdropFilter:   "blur(24px) saturate(200%)",
        borderRight:            "1px solid var(--sidebar-border)",
        boxShadow:              "4px 0 24px rgba(0,0,0,0.06)",
        zIndex:                 10,
      }}
    >
      {/* Top refraction line (liquid glass effect) */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "1px",
          background: "linear-gradient(90deg, transparent, var(--glass-highlight), transparent)",
          pointerEvents: "none",
        }}
      />

      {/* Logo */}
      <Link href="/" className="mb-2 grid h-11 w-11 place-items-center" aria-label="StockSage">
        <motion.span whileTap={{ scale: 0.88 }} className="block">
          <SageGlyph size={34} />
        </motion.span>
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-0.5">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={t(item.key)}
              aria-current={active ? "page" : undefined}
              className="group relative grid h-11 w-11 place-items-center"
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "var(--sidebar-active-bg)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              {active && (
                <motion.span
                  layoutId="sidebar-active-bar"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full"
                  style={{ background: "var(--sidebar-brand)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <motion.span
                whileTap={{ scale: 0.82 }}
                className="relative z-10 grid h-full w-full place-items-center rounded-xl transition-colors"
              >
                <Icon
                  size={21}
                  strokeWidth={active ? 2.4 : 1.8}
                  style={{ color: active ? "var(--sidebar-brand)" : "var(--sidebar-muted)" }}
                  className={cn("transition-colors", !active && "group-hover:[color:var(--sidebar-text)]")}
                />
              </motion.span>

              {/* Tooltip */}
              <span
                role="tooltip"
                className="pointer-events-none absolute left-[54px] z-50 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold opacity-0 shadow-xl transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-1"
                style={{
                  background:           "var(--glass-bg)",
                  backdropFilter:       "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  color:                "var(--fg)",
                  border:               "1px solid var(--glass-border)",
                  boxShadow:            "var(--glass-shadow)",
                }}
              >
                {t(item.key)}
              </span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/login"
        aria-label="Log in"
        className="group relative grid h-11 w-11 place-items-center rounded-xl"
      >
        <motion.span whileTap={{ scale: 0.82 }} className="grid h-full w-full place-items-center rounded-xl">
          <LogIn
            size={20}
            strokeWidth={1.8}
            style={{ color: "var(--sidebar-muted)" }}
            className="transition-colors group-hover:[color:var(--sidebar-text)]"
          />
        </motion.span>
        <span
          role="tooltip"
          className="pointer-events-none absolute left-[54px] z-50 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold opacity-0 shadow-xl transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-1"
          style={{
            background:           "var(--glass-bg)",
            backdropFilter:       "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            color:                "var(--fg)",
            border:               "1px solid var(--glass-border)",
            boxShadow:            "var(--glass-shadow)",
          }}
        >
          Log in
        </span>
      </Link>
    </aside>
  );
}
