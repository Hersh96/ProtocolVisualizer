import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/animations";

interface ToggleSwitchProps {
  on: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}

/**
 * Physical-feeling toggle that drives the GPIO output level. Uses a shared
 * layout spring on the knob so it slides rather than snaps, and exposes proper
 * switch semantics for assistive tech.
 */
export function ToggleSwitch({ on, onChange, disabled, label = "GPIO output" }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cn(
        "relative inline-flex h-8 w-14 items-center rounded-full border p-0.5 transition-colors duration-300",
        disabled && "cursor-not-allowed opacity-40",
        on
          ? "border-accent/60 bg-accent/25 shadow-neon-sm"
          : "border-white/10 bg-surface-3",
      )}
    >
      <motion.span
        layout
        transition={SPRING_SNAPPY}
        className={cn(
          "grid h-6 w-6 place-items-center rounded-full font-mono text-[10px] font-bold",
          on ? "ml-auto bg-accent text-surface-0" : "mr-auto bg-zinc-500 text-surface-0",
        )}
      >
        {on ? "1" : "0"}
      </motion.span>
    </button>
  );
}
