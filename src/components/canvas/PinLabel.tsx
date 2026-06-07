import { Tooltip } from "@/components/ui/Tooltip";
import type { PinInfo } from "@/types/protocol";
import { cn } from "@/lib/cn";

const ROLE_DOT: Record<PinInfo["role"], string> = {
  data: "bg-accent",
  clock: "bg-amber-400",
  control: "bg-sky-400",
  power: "bg-rose-400",
  ground: "bg-zinc-500",
};

interface PinLabelProps {
  pin: PinInfo;
  /** Highlight when this line is actively carrying the animated signal. */
  active?: boolean;
  align?: "left" | "right";
}

/**
 * A pin chip rendered on a device edge. Hovering (or focusing) reveals a
 * tooltip with the pin's exact physical function — e.g. MISO → "Master In /
 * Slave Out".
 */
export function PinLabel({ pin, active, align = "left" }: PinLabelProps) {
  return (
    <Tooltip title={pin.name} body={pin.description} className="w-full">
      <span
        className={cn(
          "flex w-full items-center gap-2 rounded-md border px-2 py-1 font-mono text-xs transition-colors",
          align === "right" && "flex-row-reverse text-right",
          active
            ? "border-accent/60 bg-accent/10 text-accent"
            : "border-white/5 bg-surface-3/60 text-zinc-300 hover:border-white/15",
        )}
      >
        <span className={cn("h-2 w-2 flex-none rounded-full", ROLE_DOT[pin.role])} aria-hidden />
        <span className="truncate">{pin.id}</span>
      </span>
    </Tooltip>
  );
}
