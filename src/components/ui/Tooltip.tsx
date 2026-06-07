import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface TooltipProps {
  title: string;
  body?: string;
  children: ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

/**
 * Lightweight hover/focus tooltip used for pins and lines.
 * Focusable so keyboard users get the same explanation, satisfying the
 * "hover reveals physical function" micro-interaction accessibly.
 */
export function Tooltip({ title, body, children, side = "top", className }: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      tabIndex={0}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className={cn(
              "pointer-events-none absolute left-1/2 z-50 w-56 -translate-x-1/2 rounded-lg border border-white/10 bg-surface-3/95 px-3 py-2 text-left shadow-xl backdrop-blur",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2",
            )}
          >
            <span className="block font-mono text-xs font-semibold text-accent">{title}</span>
            {body && <span className="mt-0.5 block text-xs leading-snug text-zinc-300">{body}</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
