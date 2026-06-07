import { motion } from "framer-motion";
import { Github } from "lucide-react";
import type { ProtocolMeta } from "@/types/protocol";

/** Title bar describing the active protocol, with an accent status pill. */
export function Header({ protocol }: { protocol: ProtocolMeta }) {
  const Icon = protocol.icon;
  return (
    <header className="flex items-start justify-between gap-4 px-4 pb-3 pt-4 sm:px-6">
      <motion.div
        key={protocol.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="min-w-0"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-accent/15 text-accent">
            <Icon className="h-4 w-4" />
          </span>
          <h1 className="truncate text-lg font-bold text-white sm:text-xl">
            {protocol.name}
            <span className="ml-2 hidden text-sm font-normal text-zinc-500 sm:inline">
              {protocol.longName}
            </span>
          </h1>
          {protocol.status === "preview" && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
              Preview
            </span>
          )}
        </div>
        <p className="mt-1 truncate text-sm text-zinc-400">{protocol.tagline}</p>
      </motion.div>

      <a
        href="https://github.com"
        target="_blank"
        rel="noreferrer"
        className="hidden flex-none items-center gap-1.5 rounded-lg border border-white/10 bg-surface-2 px-3 py-1.5 text-xs text-zinc-300 transition hover:text-white sm:flex"
      >
        <Github className="h-3.5 w-3.5" />
        Source
      </a>
    </header>
  );
}
