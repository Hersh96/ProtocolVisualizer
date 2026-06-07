import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Lightbulb, MousePointerClick, Radio } from "lucide-react";
import type { Bit, ProtocolMeta } from "@/types/protocol";
import { useSignalEngine } from "@/hooks/useSignalEngine";
import { CanvasFrame } from "@/components/canvas/CanvasFrame";
import { DeviceBlock } from "@/components/canvas/DeviceBlock";
import { DigitalWaveform } from "@/components/canvas/DigitalWaveform";
import { PinLabel } from "@/components/canvas/PinLabel";
import { TimelineScrubber } from "@/components/ui/TimelineScrubber";
import { ToggleSwitch } from "./ToggleSwitch";
import { VirtualLed } from "./VirtualLed";
import { cn } from "@/lib/cn";

/** Example bitstream clocked out of the GPIO pin in "Bitstream" mode (0xB2). */
const PATTERN: Bit[] = [1, 0, 1, 1, 0, 0, 1, 0];

type Mode = "live" | "stream";

interface GpioViewProps {
  protocol: ProtocolMeta;
}

/**
 * Deep interactive GPIO / DIO view.
 *
 *  - "Live toggle" mode: click the switch to drive the pin HIGH/LOW and watch
 *    the virtual LED respond instantly.
 *  - "Bitstream" mode: a byte (0xB2) is clocked out; the timeline scrubber steps
 *    through each bit, the waveform shows the trace, and the LED follows the
 *    bit currently on the wire.
 */
export function GpioView({ protocol }: GpioViewProps) {
  const [mode, setMode] = useState<Mode>("live");
  const [manualLevel, setManualLevel] = useState(false);
  const engine = useSignalEngine({ totalCycles: PATTERN.length, hz: 1.6, loop: true });

  const streamBitIndex = Math.min(PATTERN.length - 1, Math.floor(engine.position));
  const level: Bit = mode === "live" ? (manualLevel ? 1 : 0) : PATTERN[streamBitIndex]!;
  const isHigh = level === 1;

  const pinPin = protocol.pins.find((p) => p.id === "PIN" || p.id === "DO") ?? protocol.pins[0]!;
  const gndPin = protocol.pins.find((p) => p.id === "GND") ?? protocol.pins[protocol.pins.length - 1]!;

  const labels = useMemo(() => PATTERN.map(String), []);
  const status =
    mode === "stream"
      ? engine.isPlaying
        ? "STREAMING 0xB2"
        : "PAUSED"
      : isHigh
        ? "DRIVING HIGH"
        : "DRIVING LOW";

  return (
    <div className="space-y-4">
      {/* Mode switch */}
      <div className="inline-flex rounded-xl border border-white/10 bg-surface-2 p-1 text-sm">
        <ModeTab icon={MousePointerClick} active={mode === "live"} onClick={() => setMode("live")}>
          Live toggle
        </ModeTab>
        <ModeTab icon={Radio} active={mode === "stream"} onClick={() => setMode("stream")}>
          Bitstream
        </ModeTab>
      </div>

      <CanvasFrame status={status}>
        {/* Wire layer */}
        <WireLayer isHigh={isHigh} animated={mode === "stream" && engine.isPlaying} />

        {/* Controller */}
        <DeviceBlock
          side="left"
          title="MCU"
          subtitle="GPIO Controller"
          icon={<Cpu className="h-4 w-4" />}
          active={isHigh}
        >
          <PinLabel pin={pinPin} active={isHigh} />
          <div className="flex items-center justify-between gap-2 rounded-md border border-white/5 bg-surface-3/60 px-2 py-1.5">
            <span className="font-mono text-[11px] text-zinc-400">OUT</span>
            <ToggleSwitch
              on={isHigh}
              disabled={mode === "stream"}
              onChange={(v) => setManualLevel(v)}
            />
          </div>
        </DeviceBlock>

        {/* Target */}
        <DeviceBlock
          side="right"
          title="LED + Resistor"
          subtitle="Output load"
          icon={<Lightbulb className="h-4 w-4" />}
          active={isHigh}
        >
          <div className="grid place-items-center py-1">
            <VirtualLed on={isHigh} />
          </div>
          <PinLabel pin={gndPin} align="right" />
        </DeviceBlock>
      </CanvasFrame>

      {/* Waveform + timeline (bitstream mode) */}
      {mode === "stream" ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-surface-2/70 p-3">
            <DigitalWaveform bits={PATTERN} position={engine.position} labels={labels} />
          </div>
          <TimelineScrubber
            engine={engine}
            cycleLabels={labels}
            activeCaption={`Bit ${streamBitIndex} · ${isHigh ? "HIGH (1)" : "LOW (0)"}`}
          />
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-white/10 bg-surface-2/40 px-4 py-3 text-sm text-zinc-400">
          Click the switch on the MCU to drive the pin. The LED lights when the
          output is HIGH (Vcc) and goes dark at LOW (GND). Switch to{" "}
          <span className="font-medium text-accent">Bitstream</span> to clock out a
          full byte and scrub it bit-by-bit.
        </p>
      )}
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Cpu;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative isolate flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
        active ? "text-surface-0" : "text-zinc-400 hover:text-zinc-200",
      )}
    >
      {active && (
        <motion.span
          layoutId="gpio-mode"
          className="absolute inset-0 -z-10 rounded-lg bg-accent"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      <Icon className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}

/** Full-bleed SVG wire connecting the two blocks, with flowing-current effect. */
function WireLayer({ isHigh, animated }: { isHigh: boolean; animated: boolean }) {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      {/* Base wire */}
      <line
        x1={37}
        y1={50}
        x2={63}
        y2={50}
        stroke={isHigh ? "rgb(var(--accent))" : "#3f3f46"}
        strokeWidth={0.8}
        vectorEffect="non-scaling-stroke"
        style={{ transition: "stroke 0.2s" }}
      />
      {/* Flowing current overlay */}
      {isHigh && (
        <line
          x1={37}
          y1={50}
          x2={63}
          y2={50}
          stroke="rgb(var(--accent))"
          strokeWidth={1.6}
          strokeDasharray="2 3"
          vectorEffect="non-scaling-stroke"
          className={animated ? "animate-dash-flow" : undefined}
          style={{ filter: "drop-shadow(0 0 3px rgb(var(--accent)))" }}
        />
      )}
    </svg>
  );
}
