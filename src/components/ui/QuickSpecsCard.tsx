import { motion } from "framer-motion";
import { Cable, Gauge, Clock, ArrowLeftRight } from "lucide-react";
import type { QuickSpecs } from "@/types/protocol";
import { stagger, staggerItem } from "@/lib/animations";

interface QuickSpecsCardProps {
  specs: QuickSpecs;
}

const ROWS = (s: QuickSpecs) => [
  { icon: Cable, label: "Wires", value: s.wireCount },
  { icon: Gauge, label: "Max speed", value: s.maxSpeed },
  { icon: Clock, label: "Timing", value: s.synchronicity },
  { icon: ArrowLeftRight, label: "Duplex", value: s.duplex },
];

/** The "Quick Specs" card present in every protocol view. */
export function QuickSpecsCard({ specs }: QuickSpecsCardProps) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="rounded-2xl border border-white/10 bg-surface-2/70 p-4 backdrop-blur"
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        Quick Specs
      </h3>
      <dl className="grid grid-cols-2 gap-2.5">
        {ROWS(specs).map(({ icon: Icon, label, value }) => (
          <motion.div
            key={label}
            variants={staggerItem}
            className="rounded-xl border border-white/5 bg-surface-3/60 p-3"
          >
            <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              <Icon className="h-3.5 w-3.5 text-accent" aria-hidden />
              {label}
            </dt>
            <dd className="mt-1 font-mono text-sm font-medium text-zinc-100">{value}</dd>
          </motion.div>
        ))}
      </dl>
    </motion.div>
  );
}
