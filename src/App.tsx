import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileTabs } from "@/components/layout/MobileTabs";
import { Header } from "@/components/layout/Header";
import { ProtocolView } from "@/components/protocols/ProtocolView";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAccentTheme } from "@/hooks/useAccentTheme";
import { PROTOCOLS } from "@/data/protocols";
import type { ProtocolId } from "@/types/protocol";

export default function App() {
  const [active, setActive] = useState<ProtocolId>("gpio");
  const protocol = PROTOCOLS[active];

  // Re-color the whole UI to match the selected protocol's neon accent.
  useAccentTheme(active);

  return (
    <div className="flex h-full min-h-screen bg-surface-0 text-zinc-200">
      <Sidebar active={active} onSelect={setActive} />

      <main className="flex min-w-0 flex-1 flex-col">
        <Header protocol={protocol} />
        <MobileTabs active={active} onSelect={setActive} />

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Keyed remount guarantees the new protocol always renders, and the
              ErrorBoundary resets per protocol. */}
          <ErrorBoundary key={active}>
            <ProtocolView protocol={protocol} />
          </ErrorBoundary>
        </div>

        <footer className="border-t border-white/10 px-4 py-2.5 text-center text-[11px] text-zinc-600 sm:px-6">
          ProtocolVisualizer · built with React, Vite, Tailwind &amp; Framer Motion
        </footer>
      </main>
    </div>
  );
}
