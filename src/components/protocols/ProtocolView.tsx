import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Code2 } from "lucide-react";
import type { ProtocolMeta } from "@/types/protocol";
import { QuickSpecsCard } from "@/components/ui/QuickSpecsCard";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { GpioView } from "./gpio/GpioView";
import { ProtocolEngineView } from "./ProtocolEngineView";
import { LearnContent } from "./LearnContent";
import { fadeUp } from "@/lib/animations";
import { cn } from "@/lib/cn";

type Tab = "visualize" | "implement";

export function ProtocolView({ protocol }: { protocol: ProtocolMeta }) {
  const [tab, setTab] = useState<Tab>("visualize");
  const isGpioFamily = protocol.id === "gpio" || protocol.id === "dio";

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <div className="mb-4 inline-flex rounded-xl border border-white/10 bg-surface-2 p-1 text-sm">
        <TabButton icon={Activity} active={tab === "visualize"} onClick={() => setTab("visualize")}>
          Visualize
        </TabButton>
        <TabButton icon={Code2} active={tab === "implement"} onClick={() => setTab("implement")}>
          Implement
        </TabButton>
      </div>

      {/* Direct conditional render (keyed) — no AnimatePresence, so the new tab
          always mounts even though the views contain layoutId elements. */}
      {tab === "visualize" ? (
        <motion.div
          key="visualize"
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]"
        >
          <div className="min-w-0">
            {isGpioFamily ? <GpioView protocol={protocol} /> : <ProtocolEngineView protocol={protocol} />}
          </div>
          <div className="space-y-4">
            <QuickSpecsCard specs={protocol.specs} />
            <InfoPanel protocol={protocol} />
          </div>
        </motion.div>
      ) : (
        <motion.div key="implement" variants={fadeUp} initial="hidden" animate="show" className="mx-auto max-w-4xl">
          <LearnContent protocol={protocol} />
        </motion.div>
      )}
    </motion.div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Activity;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative isolate flex items-center gap-1.5 rounded-lg px-4 py-1.5 font-medium transition-colors",
        active ? "text-surface-0" : "text-zinc-400 hover:text-zinc-200",
      )}
    >
      {active && (
        <motion.span
          layoutId="protocol-tab"
          className="absolute inset-0 -z-10 rounded-lg bg-accent"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      <Icon className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}
