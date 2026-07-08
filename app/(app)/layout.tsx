import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { LiveTicker } from "@/components/layout/LiveTicker";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { MobileNav } from "@/components/layout/MobileNav";
import { UIProvider } from "@/components/layout/ui-context";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
    <UIProvider>
      {/* Fixed mesh background layer */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          background: "var(--mesh-bg)",
          pointerEvents: "none",
        }}
      />

      <div className="flex h-dvh overflow-hidden">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <LiveTicker />
          <main className="min-h-0 flex-1 overflow-y-auto pb-nav md:pb-0">{children}</main>
        </div>
        <FloatingActions />
      </div>

      <MobileNav />
    </UIProvider>
    </LanguageProvider>
  );
}
