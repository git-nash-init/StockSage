"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { MessagesSquare, Compass, Users, Briefcase, LineChart } from "lucide-react";
import { useLang } from "@/lib/i18n/LanguageProvider";

const NAV = [
  { href: "/",          key: "nav_chatbot",   icon: MessagesSquare },
  { href: "/dashboard", key: "nav_dashboard", icon: Compass },
  { href: "/agents",    key: "nav_agents",    icon: Users },
  { href: "/portfolio", key: "nav_portfolio", icon: Briefcase },
  { href: "/chart",     key: "nav_chart",     icon: LineChart },
];

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLang();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around md:hidden"
      style={{
        background: "var(--sidebar-bg)",
        backdropFilter: "blur(24px) saturate(200%)",
        WebkitBackdropFilter: "blur(24px) saturate(200%)",
        borderTop: "1px solid var(--glass-border)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        minHeight: "4rem",
        boxShadow: "0 -4px 24px rgba(0,0,0,0.12)",
      }}
    >
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-label={t(item.key)}
            aria-current={active ? "page" : undefined}
            className="relative flex flex-col items-center gap-0.5 px-3 py-2"
          >
            {active && (
              <motion.span
                layoutId="mobile-nav-active"
                className="absolute -top-[1px] left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-full"
                style={{ background: "var(--brand)" }}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <motion.span
              whileTap={{ scale: 0.82 }}
              className="flex flex-col items-center gap-0.5"
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                style={{ color: active ? "var(--sidebar-brand)" : "var(--sidebar-muted)" }}
              />
              <span
                className="text-[10px] font-semibold"
                style={{ color: active ? "var(--sidebar-brand)" : "var(--sidebar-muted)" }}
              >
                {t(item.key)}
              </span>
            </motion.span>
          </Link>
        );
      })}
    </nav>
  );
}
