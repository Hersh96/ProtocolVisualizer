import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, MemoryStick } from "lucide-react";
import type { ProtocolMeta } from "@/types/protocol";
import type { ProtocolFrame, FrameTrace } from "@/types/frame";
import { FRAMES } from "@/data/frames";
import { useSignalEngine } from "@/hooks/useSignalEngine";
import { CanvasFrame } from "@/components/canvas/CanvasFrame";
import { DeviceBlock } from "@/components/canvas/DeviceBlock";
import { PinLabel } from "@/components/canvas/PinLabel";
import { MultiWaveform } from "@/components/canvas/MultiWaveform";
import { TimelineScrubber } from "@/components/ui/TimelineScrubber";
import { cn } from "@/lib/cn";

interface ProtocolEngineViewProps {
  protocol: ProtocolMeta;
}

function useProtocolFrame(protocol: ProtocolMeta) {
  const [parity, setParity] = useState<"none" | "even">("none");
  const [arbitration, setArbitration] = useState(true);

  const frame: ProtocolFrame = useMemo(() => {
    switch (protocol.id) {
      case "uart":
        return FRAMES.uart[parity];
      case "spi":
        return FRAMES.spi.default;
      case "i2c":
        return FRAMES.i2c.default;
      case "can":
        return arbitration ? FRAMES.can.arb : FRAMES.can.single;
      default:
        return FRAMES.spi.default;
    }
  }, [protocol.id, parity, arbitration]);

  return { frame, parity, setParity, arbitration, setArbitration };
}

export function ProtocolEngineView({ protocol }: ProtocolEngineViewProps) {
  const { frame, parity, setParity, arbitration, setArbitration } = useProtocolFrame(protocol);
  const engine = useSignalEngine({ totalCycles: frame.totalSamples, hz: 3, loop: true });

  const sample = Math.min(frame.totalSamples - 1, Math.floor(engine.position));
  const progress = engine.position / frame.totalSamples;
  const activeRegion = frame.regions.find((r) => sample >= r.start && sample < r.start + r.len);

  const traceHigh = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const t of frame.traces) {
      const v = t.samples[sample] ?? 0;
      map[t.id] = t.range ? false : v === 1;
    }
    return map;
  }, [frame, sample]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {protocol.id === "uart" && (
          <Segmented
            label="Parity"
            options={[
              { id: "none", label: "8N1" },
              { id: "even", label: "8E1" },
            ]}
            value={parity}
            onChange={(v) => setParity(v as "none" | "even")}
          />
        )}
        {protocol.id === "can" && (
          <Segmented
            label="Mode"
            options={[
              { id: "arb", label: "Arbitration (2 nodes)" },
              { id: "single", label: "Single frame" },
            ]}
            value={arbitration ? "arb" : "single"}
            onChange={(v) => setArbitration(v === "arb")}
          />
        )}
        <span className="ml-auto rounded-lg border border-white/10 bg-surface-2 px-3 py-1.5 font-mono text-xs text-zinc-400">
          {frame.caption}
        </span>
      </div>

      <CanvasFrame status={activeRegion ? activeRegion.label : "IDLE"}>
        <BusWires frame={frame} progress={progress} playing={engine.isPlaying} traceHigh={traceHigh} />
        <DeviceBlock
          side="left"
          title="Controller"
          subtitle={protocol.name}
          icon={<Cpu className="h-4 w-4" />}
          active={engine.isPlaying}
        >
          {protocol.pins.slice(0, 3).map((p) => (
            <PinLabel key={p.id} pin={p} active={traceHigh[p.id]} />
          ))}
        </DeviceBlock>
        <DeviceBlock
          side="right"
          title="Target"
          subtitle="Peripheral / Node"
          icon={<MemoryStick className="h-4 w-4" />}
          active={engine.isPlaying}
        >
          {protocol.pins.slice(0, 3).map((p) => (
            <PinLabel key={p.id} pin={p} align="right" active={traceHigh[p.id]} />
          ))}
        </DeviceBlock>
      </CanvasFrame>

      <FrameReadout frame={frame} sample={sample} activeStart={activeRegion?.start ?? -1} />

      <div className="rounded-2xl border border-white/10 bg-surface-2/70 p-3">
        <MultiWaveform frame={frame} position={engine.position} />
        <Legend traces={frame.traces} />
      </div>

      <TimelineScrubber
        engine={engine}
        activeCaption={
          activeRegion ? `${activeRegion.label}${activeRegion.kind === "data" ? "" : ` · ${activeRegion.kind.toUpperCase()}`}` : undefined
        }
      />
      {activeRegion?.note && (
        <motion.p
          key={activeRegion.label + activeRegion.start}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 rounded-xl border border-accent/20 bg-accent/5 px-4 py-2.5 text-sm text-zinc-300"
        >
          <span className="font-mono font-semibold text-accent">{activeRegion.label}</span>
          <span>{activeRegion.note}</span>
        </motion.p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const KIND_COLOR: Record<string, string> = {
  data: "rgb(var(--accent))",
  addr: "#38bdf8",
  ack: "#4ade80",
  rw: "#c084fc",
  parity: "#fbbf24",
  ctrl: "#c084fc",
  crc: "#22d3ee",
  delim: "#64748b",
  eof: "#94a3b8",
  start: "#34d399",
  sof: "#34d399",
  stop: "#fb7185",
  arb: "#f43f5e",
  idle: "#52525b",
};

/** Live readout: the bit currently on the primary line + a scrollable bit tape. */
function FrameReadout({ frame, sample, activeStart }: { frame: ProtocolFrame; sample: number; activeStart: number }) {
  const primary = frame.traces.find((t) => t.id === frame.primaryTraceId) ?? frame.traces[0]!;
  const level = primary.samples[sample] ?? 0;
  const analog = frame.traces.filter((t) => t.range);

  // bit value sampled from the primary line at each region's start
  const cells = frame.regions.map((r) => ({
    label: r.label,
    kind: r.kind,
    active: r.start === activeStart,
    bit: primary.range ? null : primary.samples[r.start] ?? null,
    showBit: ["data", "addr", "rw", "ack", "parity", "ctrl", "crc", "sof", "arb", "delim", "eof"].includes(r.kind),
  }));

  return (
    <div className="rounded-2xl border border-white/10 bg-surface-2/70 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="text-zinc-500">
          <span className="font-mono text-zinc-300">{primary.name}</span> ={" "}
          <span className="font-mono font-semibold text-accent">{level ? "HIGH (1)" : "LOW (0)"}</span>
        </span>
        {analog.map((t) => (
          <span key={t.id} className="text-zinc-500">
            <span className="font-mono text-zinc-300">{t.name}</span> ={" "}
            <span className="font-mono font-semibold" style={{ color: "#f472b6" }}>
              {(t.samples[sample] ?? 0).toFixed(1)}
              {t.unitLabel}
            </span>
          </span>
        ))}
        {frame.primaryTraceId === "BUS" && (
          <span className="text-zinc-500">
            state ={" "}
            <span className="font-mono font-semibold text-accent">{level ? "recessive" : "dominant"}</span>
          </span>
        )}
      </div>
      <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1">
        {cells.map((c, i) => (
          <div
            key={i}
            className={cn(
              "flex min-w-[34px] flex-none flex-col items-center rounded-md border px-1 py-1 transition-colors",
              c.active ? "border-accent bg-accent/15" : "border-white/5 bg-surface-3/50",
            )}
          >
            <span className="font-mono text-[9px]" style={{ color: KIND_COLOR[c.kind] ?? "#a1a1aa" }}>
              {c.label}
            </span>
            <span className="font-mono text-sm font-bold text-zinc-100">{c.showBit && c.bit != null ? c.bit : "·"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ROLE_LABEL: Record<FrameTrace["role"], { label: string; color: string }> = {
  data: { label: "Data", color: "rgb(var(--accent))" },
  clock: { label: "Clock", color: "#fbbf24" },
  control: { label: "Control", color: "#38bdf8" },
  diff: { label: "Differential", color: "#f472b6" },
  bus: { label: "Bus", color: "rgb(var(--accent))" },
  node: { label: "Node", color: "#a78bfa" },
};

function Legend({ traces }: { traces: FrameTrace[] }) {
  const roles = Array.from(new Set(traces.map((t) => t.role)));
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-2">
      {roles.map((r) => (
        <span key={r} className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <span className="h-2 w-3 rounded-sm" style={{ background: ROLE_LABEL[r].color }} />
          {ROLE_LABEL[r].label}
        </span>
      ))}
    </div>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs uppercase tracking-wide text-zinc-500">{label}</span>
      <div className="inline-flex rounded-lg border border-white/10 bg-surface-2 p-0.5 text-sm">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={cn(
              "relative isolate rounded-md px-3 py-1 font-medium transition-colors",
              value === o.id ? "text-surface-0" : "text-zinc-400 hover:text-zinc-200",
            )}
          >
            {value === o.id && (
              <motion.span
                layoutId={`seg-${label}`}
                className="absolute inset-0 -z-10 rounded-md bg-accent"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function BusWires({
  frame,
  progress,
  playing,
  traceHigh,
}: {
  frame: ProtocolFrame;
  progress: number;
  playing: boolean;
  traceHigh: Record<string, boolean>;
}) {
  const n = frame.traces.length;
  const x1 = 37;
  const x2 = 63;
  const tokenX = x1 + Math.min(1, progress) * (x2 - x1);

  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {frame.traces.map((t, i) => {
        const y = 50 + (i - (n - 1) / 2) * 12;
        const high = traceHigh[t.id];
        const isData = t.role === "data" || t.role === "bus" || t.role === "node";
        const stroke = high ? "rgb(var(--accent))" : "#3f3f46";
        return (
          <g key={t.id}>
            <line
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke={stroke}
              strokeWidth={high ? 1.4 : 0.8}
              vectorEffect="non-scaling-stroke"
              style={{ transition: "stroke 0.15s" }}
            />
            {high && (
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke="rgb(var(--accent))"
                strokeWidth={1.6}
                strokeDasharray="2 3"
                vectorEffect="non-scaling-stroke"
                className={playing ? "animate-dash-flow" : undefined}
                style={{ filter: "drop-shadow(0 0 2px rgb(var(--accent)))" }}
              />
            )}
            {isData && (
              <circle cx={tokenX} cy={y} r={1.6} fill={high ? "rgb(var(--accent))" : "#71717a"} vectorEffect="non-scaling-stroke" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
