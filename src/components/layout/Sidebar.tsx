import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { PROTOCOL_ORDER, PROTOCOLS } from "@/data/protocols";
import type { ProtocolId } from "@/types/protocol";
import { cn } from "@/lib/cn";

interface SidebarProps {
  active: ProtocolId;
  onSelect: (id: ProtocolId) => void;
}

export function Sidebar({ active, onSelect }: SidebarProps) {
  return (
    <aside className="hidden w-60 flex-none flex-col border-r border-white/10 bg-surface-1/60 p-4 lg:flex">
      <Brand />
      <nav className="mt-6 flex flex-col gap-1" aria-label="Protocols">
        {PROTOCOL_ORDER.map((id) => {
          const p = PROTOCOLS[id];
          const Icon = p.icon;
          const isActive = id === active;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group relative isolate flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors",
                isActive ? "text-white" : "text-zinc-400 hover:text-zinc-100",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 -z-10 rounded-xl border border-accent/40 bg-accent/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon
                className={cn("h-4 w-4 flex-none", isActive ? "text-accent" : "text-zinc-500")}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{p.name}</span>
                <span className="block truncate text-[11px] text-zinc-500">{p.tagline}</span>
              </span>
            </button>
          );
        })}
      </nav>
      <FooterNote />
    </aside>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent shadow-neon-sm">
        <Activity className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-bold text-white">Protocol</p>
        <p className="-mt-0.5 text-sm font-bold text-accent">Visualizer</p>
      </div>
    </div>
  );
}

function FooterNote() {
  return (
    <p className="mt-auto pt-6 text-[11px] leading-relaxed text-zinc-600">
      Interactive explainers for hardware comms. Hover any pin to learn its
      function; scrub the timeline to step through each clock cycle.
    </p>
  );
}
