import Link from "next/link";
import { cn } from "@/lib/utils";
import { SageGlyph } from "./SageMascot";

export function Logo({
  collapsed = false,
  className,
}: {
  collapsed?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="StockSage home">
      <SageGlyph size={collapsed ? 30 : 28} />
      {!collapsed && (
        <span
          className="text-[17px] font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Stock<span style={{ color: "var(--brand)" }}>Sage</span>
        </span>
      )}
    </Link>
  );
}
