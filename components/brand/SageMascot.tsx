import { cn } from "@/lib/utils";

/**
 * StockSage mascot — a friendly Indian rishi (sage) seated in calm,
 * holding a candlestick "scroll". Replaces EvenStocks' robot cat.
 * Flat, brand-tinted illustration that reads on dark + light.
 */
export function SageMascot({ className, size = 200 }: { className?: string; size?: number }) {
  return (
    <svg
      className={cn(className)}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="StockSage sage mascot"
    >
      <defs>
        <linearGradient id="halo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2bd09b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#02634d" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="robe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea7a1d" />
        </linearGradient>
        <linearGradient id="robeShawl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#04a37d" />
          <stop offset="100%" stopColor="#02634d" />
        </linearGradient>
      </defs>

      {/* Halo / aura */}
      <circle cx="100" cy="92" r="64" fill="url(#halo)" />
      <circle cx="100" cy="74" r="34" fill="none" stroke="#2bd09b" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="3 6" />

      {/* Shoulders / shawl */}
      <path d="M52 168c4-30 22-46 48-46s44 16 48 46c1 6-4 10-10 10H62c-6 0-11-4-10-10Z" fill="url(#robeShawl)" />
      {/* Saffron robe front */}
      <path d="M72 178c2-24 12-38 28-38s26 14 28 38c0 0-12 6-28 6s-28-6-28-6Z" fill="url(#robe)" />
      {/* Folded hands */}
      <path d="M84 158c5-5 11-7 16-7s11 2 16 7c2 2 1 6-3 7-5 1-9 2-13 2s-8-1-13-2c-4-1-5-5-3-7Z" fill="#e7b98a" />

      {/* Neck */}
      <rect x="92" y="98" width="16" height="16" rx="6" fill="#e7b98a" />

      {/* Head */}
      <circle cx="100" cy="78" r="26" fill="#f0c89c" />
      {/* Hair bun / jata */}
      <circle cx="100" cy="48" r="10" fill="#efe9e2" />
      <path d="M74 78c0-16 12-28 26-28s26 12 26 28c-6-8-15-12-26-12S80 70 74 78Z" fill="#efe9e2" />
      {/* Ears */}
      <circle cx="74" cy="80" r="5" fill="#e7b98a" />
      <circle cx="126" cy="80" r="5" fill="#e7b98a" />

      {/* Tilak */}
      <path d="M100 58c-3 6-3 10 0 16 3-6 3-10 0-16Z" fill="#c2410c" />
      {/* Eyes (calm, content) */}
      <path d="M86 80c2-2 6-2 8 0" stroke="#3a2a1a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M106 80c2-2 6-2 8 0" stroke="#3a2a1a" strokeWidth="2.4" strokeLinecap="round" />
      {/* Smile */}
      <path d="M92 90c4 4 12 4 16 0" stroke="#7a4a2a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* Moustache + flowing beard */}
      <path d="M90 92c4 3 16 3 20 0-2 16-6 26-10 30-4-4-8-14-10-30Z" fill="#efe9e2" />

      {/* Candlestick scroll held in hands */}
      <g transform="translate(76 150)">
        <rect x="0" y="0" width="48" height="20" rx="4" fill="#0e1311" stroke="#2bd09b" strokeWidth="1.5" />
        <rect x="7" y="6" width="3" height="10" rx="1" fill="#4ade80" />
        <line x1="8.5" y1="3" x2="8.5" y2="18" stroke="#4ade80" strokeWidth="1" />
        <rect x="16" y="4" width="3" height="9" rx="1" fill="#f87171" />
        <line x1="17.5" y1="2" x2="17.5" y2="16" stroke="#f87171" strokeWidth="1" />
        <rect x="25" y="7" width="3" height="9" rx="1" fill="#4ade80" />
        <line x1="26.5" y1="4" x2="26.5" y2="18" stroke="#4ade80" strokeWidth="1" />
        <rect x="34" y="5" width="3" height="8" rx="1" fill="#4ade80" />
        <line x1="35.5" y1="3" x2="35.5" y2="16" stroke="#4ade80" strokeWidth="1" />
      </g>
    </svg>
  );
}

/** Compact circular glyph used in the sidebar / logo lockup. */
export function SageGlyph({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg
      className={cn(className)}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="StockSage"
    >
      <rect width="40" height="40" rx="11" fill="#02634d" />
      <circle cx="20" cy="15.5" r="6.5" fill="#f0c89c" />
      <path d="M12 15c0-4 3.6-7 8-7s8 3 8 7c-2-2.4-4.6-3.6-8-3.6S14 12.6 12 15Z" fill="#efe9e2" />
      <path d="M16 17c2 1.4 6 1.4 8 0-1 6-2.4 9.6-4 11.4-1.6-1.8-3-5.4-4-11.4Z" fill="#efe9e2" />
      <path d="M20 11c-1.4 2.6-1.4 4.2 0 6.8 1.4-2.6 1.4-4.2 0-6.8Z" fill="#c2410c" />
      <path d="M11 33c1-6 4.4-9 9-9s8 3 9 9c.2 1.2-.8 2-2 2H13c-1.2 0-2.2-.8-2-2Z" fill="#2bd09b" />
    </svg>
  );
}
