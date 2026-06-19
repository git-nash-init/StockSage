import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { LiveTicker } from "@/components/layout/LiveTicker";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { UIProvider } from "@/components/layout/ui-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <UIProvider>
      <div className="flex h-dvh overflow-hidden" style={{ background: "var(--bg)" }}>
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <LiveTicker />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
        <FloatingActions />
      </div>
    </UIProvider>
  );
}
