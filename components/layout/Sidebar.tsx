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
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SageGlyph } from "@/components/brand/SageMascot";

const NAV = [
  { href: "/", label: "Chatbot", icon: MessagesSquare },
  { href: "/dashboard", label: "Dashboard", icon: Compass },
  { href: "/agents", label: "Agents", icon: Users },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/chart", label: "Advanced Chart", icon: LineChart },
  { href: "/deep-dive", label: "Deep Dive", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="hidden md:flex w-[68px] shrink-0 flex-col items-center gap-1 border-r py-3"
      style={{ background: "var(--sidebar-bg)", borderColor: "var(--sidebar-border)" }}
    >
      <Link href="/" className="mb-2 grid place-items-center" aria-label="StockSage">
        <SageGlyph size={34} />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-1">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="group relative grid h-11 w-11 place-items-center"
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "var(--sidebar-active-bg)" }}
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <motion.span
                whileTap={{ scale: 0.86 }}
                className="relative z-10 grid h-full w-full place-items-center rounded-xl transition-colors"
              >
                <Icon
                  size={21}
                  strokeWidth={active ? 2.4 : 1.9}
                  style={{ color: active ? "var(--sidebar-brand)" : "var(--sidebar-muted)" }}
                  className="transition-colors group-hover:[color:var(--sidebar-text)]"
                />
              </motion.span>

              {/* Tooltip */}
              <span
                role="tooltip"
                className="pointer-events-none absolute left-[52px] z-50 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
                style={{
                  background: "var(--surface)",
                  color: "var(--fg)",
                  border: "1px solid var(--border)",
                }}
              >
                {item.label}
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
        <LogIn size={20} strokeWidth={1.9} style={{ color: "var(--sidebar-muted)" }} />
        <span
          role="tooltip"
          className="pointer-events-none absolute left-[52px] z-50 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
          style={{ background: "var(--surface)", color: "var(--fg)", border: "1px solid var(--border)" }}
        >
          Log in
        </span>
      </Link>
    </aside>
  );
}
