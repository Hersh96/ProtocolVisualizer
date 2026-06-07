import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { SPRING_SOFT } from "@/lib/animations";
import { cn } from "@/lib/cn";

interface DeviceBlockProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  side: "left" | "right";
  /** Pins/labels rendered on the connecting edge of the block. */
  children?: ReactNode;
  active?: boolean;
}

/**
 * A labelled IC/chip block (the Controller on the left, the Target on the
 * right). Absolutely positioned within a CanvasFrame and vertically centred.
 */
export function DeviceBlock({ title, subtitle, icon, side, children, active }: DeviceBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: side === "left" ? -16 : 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={SPRING_SOFT}
      className={cn(
        "absolute top-1/2 z-10 w-[34%] max-w-[220px] -translate-y-1/2",
        side === "left" ? "left-[3%]" : "right-[3%]",
      )}
    >
      <div
        className={cn(
          "relative rounded-xl border bg-surface-2/90 px-3 py-4 backdrop-blur transition-shadow duration-300",
          active ? "border-accent/60 shadow-neon" : "border-white/10",
        )}
      >
        {/* Chip notch */}
        <span className="absolute left-1/2 top-0 h-1.5 w-6 -translate-x-1/2 -translate-y-1/2 rounded-b-full border border-white/10 bg-surface-3" />
        <div className="flex items-center gap-2">
          {icon && <span className="text-accent">{icon}</span>}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-100">{title}</p>
            {subtitle && <p className="truncate text-[11px] text-zinc-500">{subtitle}</p>}
          </div>
        </div>
        {children && <div className="mt-3 space-y-1.5">{children}</div>}
      </div>
    </motion.div>
  );
}
