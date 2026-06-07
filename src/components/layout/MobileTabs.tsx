import { motion } from "framer-motion";
import { PROTOCOL_ORDER, PROTOCOLS } from "@/data/protocols";
import type { ProtocolId } from "@/types/protocol";
import { cn } from "@/lib/cn";

interface MobileTabsProps {
  active: ProtocolId;
  onSelect: (id: ProtocolId) => void;
}

/** Horizontally scrollable protocol tabs for tablet/mobile widths. */
export function MobileTabs({ active, onSelect }: MobileTabsProps) {
  return (
    <div className="lg:hidden">
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-white/10 px-3 pb-2.5">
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
                "relative isolate flex flex-none items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                isActive ? "text-white" : "text-zinc-400",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="tab-active"
                  className="absolute inset-0 -z-10 rounded-lg border border-accent/40 bg-accent/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className={cn("h-3.5 w-3.5", isActive ? "text-accent" : "text-zinc-500")} />
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
