import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CanvasFrameProps {
  children: ReactNode;
  /** Optional top-right status chip (e.g. "IDLE", "TRANSMITTING"). */
  status?: ReactNode;
  className?: string;
}

/**
 * The shared stage for every protocol diagram: a blueprint-grid surface with a
 * fixed 16:9-ish aspect that holds absolutely-positioned HTML device blocks and
 * an SVG wire layer. Keeping it HTML-on-SVG (rather than pure SVG) lets pins use
 * the same accessible Tooltip component as the rest of the app.
 */
export function CanvasFrame({ children, status, className }: CanvasFrameProps) {
  return (
    <div
      className={cn(
        "bg-blueprint relative w-full overflow-hidden rounded-2xl border border-white/10 bg-surface-1",
        "aspect-[16/10] sm:aspect-[16/8]",
        className,
      )}
    >
      {/* Corner registration marks for a schematic feel. */}
      <CornerMarks />
      {status && (
        <div className="absolute right-3 top-3 z-20 rounded-full border border-white/10 bg-surface-3/80 px-3 py-1 font-mono text-[11px] text-accent backdrop-blur">
          {status}
        </div>
      )}
      {children}
    </div>
  );
}

function CornerMarks() {
  const base = "absolute h-4 w-4 border-accent/40";
  return (
    <>
      <span className={cn(base, "left-2 top-2 border-l border-t")} />
      <span className={cn(base, "right-2 top-2 border-r border-t")} />
      <span className={cn(base, "bottom-2 left-2 border-b border-l")} />
      <span className={cn(base, "bottom-2 right-2 border-b border-r")} />
    </>
  );
}
