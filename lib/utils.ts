import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format an INR amount like ₹1,309.50 (Indian grouping). */
export function inr(value: number, opts: { decimals?: number; symbol?: boolean } = {}) {
  const { decimals = 2, symbol = true } = opts;
  const formatted = value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return symbol ? `₹${formatted}` : formatted;
}

/** Compact crore market-cap label, e.g. ₹18,45,904Cr. */
export function crore(value: number) {
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}Cr.`;
}

/** +1.92% / -1.40% with sign. */
export function pct(value: number, decimals = 2) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}
