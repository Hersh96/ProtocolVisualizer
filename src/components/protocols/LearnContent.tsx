import { motion } from "framer-motion";
import { AlertTriangle, BookOpen, Code2, Cable, SlidersHorizontal } from "lucide-react";
import type { ProtocolMeta } from "@/types/protocol";
import { LEARN } from "@/data/learn";
import { LEARN_EXTRA } from "@/data/learnExtra";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { WiringDiagram } from "@/components/canvas/WiringDiagram";
import { stagger, staggerItem } from "@/lib/animations";

export function LearnContent({ protocol }: { protocol: ProtocolMeta }) {
  const learn = LEARN[protocol.id];
  const extra = LEARN_EXTRA[protocol.id];
  const sections = [...learn.sections, ...extra.sections];

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">
      {/* Key parameters */}
      <motion.section variants={staggerItem} className="rounded-2xl border border-accent/20 bg-accent/[0.04] p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          Key parameters
        </h3>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {extra.params.map((p) => (
            <div key={p.label} className="flex flex-col border-b border-white/5 pb-2">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{p.label}</dt>
              <dd className="font-mono text-sm text-zinc-100">{p.value}</dd>
            </div>
          ))}
        </dl>
      </motion.section>

      {/* Reference sections */}
      <motion.section variants={staggerItem} className="rounded-2xl border border-white/10 bg-surface-2/70 p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <BookOpen className="h-4 w-4 text-accent" />
          How it works
        </h3>
        <div className="space-y-5">
          {sections.map((s) => (
            <div key={s.title}>
              <h4 className="mb-1.5 text-sm font-semibold text-accent">{s.title}</h4>
              <div className="space-y-2">
                {s.paragraphs.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-zinc-300">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Wiring */}
      <motion.section variants={staggerItem} className="rounded-2xl border border-white/10 bg-surface-2/70 p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Cable className="h-4 w-4 text-accent" />
          Wiring
        </h3>
        <WiringDiagram protocol={protocol.id} />
      </motion.section>

      {/* Pitfalls */}
      <motion.section variants={staggerItem} className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-300">
          <AlertTriangle className="h-4 w-4" />
          Common pitfalls
        </h3>
        <ul className="space-y-2">
          {learn.pitfalls.map((p) => (
            <li key={p} className="flex gap-2 text-sm leading-snug text-zinc-300">
              <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-amber-400" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </motion.section>

      {/* Code examples */}
      <motion.section variants={staggerItem}>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Code2 className="h-4 w-4 text-accent" />
          Code examples
        </h3>
        <CodeBlock samples={learn.code} />
        <p className="mt-2 text-xs text-zinc-500">
          Switch tabs for different stacks. Examples are minimal but complete — copy, adjust pins/addresses, and build.
        </p>
      </motion.section>
    </motion.div>
  );
}
