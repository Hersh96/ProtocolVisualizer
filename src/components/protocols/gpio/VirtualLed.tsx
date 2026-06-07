import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Virtual LED that lights neon-accent when the pin is HIGH and fades to a dim
 * grey when LOW. The glow is a separate animated layer so the transition reads
 * as an actual diode warming up rather than a flat color swap.
 */
export function VirtualLed({ on }: { on: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative grid place-items-center">
        {/* Outer glow halo */}
        <motion.span
          aria-hidden
          className="absolute h-14 w-14 rounded-full bg-accent blur-xl"
          animate={{ opacity: on ? 0.7 : 0, scale: on ? 1 : 0.6 }}
          transition={{ duration: 0.25 }}
        />
        {/* LED dome */}
        <motion.span
          className={cn(
            "relative grid h-9 w-9 place-items-center rounded-full border",
            on ? "border-accent" : "border-white/15",
          )}
          animate={{
            backgroundColor: on ? "rgb(var(--accent))" : "#27272a",
            boxShadow: on
              ? "0 0 18px 2px rgb(var(--accent) / 0.8), inset 0 0 6px rgba(255,255,255,0.6)"
              : "inset 0 0 4px rgba(0,0,0,0.6)",
          }}
          transition={{ duration: 0.2 }}
        >
          {/* Specular highlight */}
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              on ? "bg-white/80" : "bg-white/10",
            )}
          />
        </motion.span>
      </div>
      <span
        className={cn(
          "font-mono text-[10px] font-semibold transition-colors",
          on ? "text-accent" : "text-zinc-600",
        )}
      >
        {on ? "ON · HIGH" : "OFF · LOW"}
      </span>
    </div>
  );
}
