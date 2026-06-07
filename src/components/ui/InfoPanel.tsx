import { motion } from "framer-motion";
import { Info } from "lucide-react";
import type { ProtocolMeta } from "@/types/protocol";
import { fadeUp } from "@/lib/animations";

/** "How it works" summary bullets and the pin legend for the active protocol. */
export function InfoPanel({ protocol }: { protocol: ProtocolMeta }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="rounded-2xl border border-white/10 bg-surface-2/70 p-4 backdrop-blur"
    >
      <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        <Info className="h-3.5 w-3.5 text-accent" aria-hidden />
        How it works
      </h3>
      <ul className="space-y-2">
        {protocol.summary.map((line) => (
          <li key={line} className="flex gap-2 text-sm leading-snug text-zinc-300">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-accent" aria-hidden />
            {line}
          </li>
        ))}
      </ul>

      <h4 className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Lines
      </h4>
      <ul className="space-y-1.5">
        {protocol.pins.map((pin) => (
          <li key={pin.id} className="flex items-baseline gap-2 text-xs text-zinc-400">
            <span className="font-mono font-semibold text-accent">{pin.id}</span>
            <span className="text-zinc-500">·</span>
            <span>{pin.name}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
