import { Play, Pause, RotateCcw, Gauge } from "lucide-react";
import type { SignalEngine } from "@/hooks/useSignalEngine";
import { cn } from "@/lib/cn";

interface TimelineScrubberProps {
  engine: SignalEngine;
  /** Optional label for each cycle/slot, shown as tick captions. */
  cycleLabels?: string[];
  /** Caption describing the current slot (e.g. "Bit 3 · DATA"). */
  activeCaption?: string;
}

const SPEEDS = [0.75, 1.5, 3] as const;

/**
 * Clock-cycle timeline: a scrub slider plus transport controls.
 * Dragging the slider seeks the shared engine, scrubbing the exact bit that is
 * travelling down the wire at that instant.
 */
export function TimelineScrubber({ engine, cycleLabels, activeCaption }: TimelineScrubberProps) {
  const { position, totalCycles, isPlaying, speed, toggle, reset, seek, setSpeed } = engine;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface-2/70 p-4 backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-surface-0 shadow-neon-sm transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-surface-3 text-zinc-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Reset to start"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="min-w-0 flex-1 text-center">
          <span className="block truncate font-mono text-xs text-accent">
            {activeCaption ?? `cycle ${Math.floor(position)} / ${totalCycles}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Gauge className="h-3.5 w-3.5 text-zinc-500" aria-hidden />
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={cn(
                "rounded-md px-1.5 py-0.5 font-mono text-[11px] transition",
                speed === s
                  ? "bg-accent text-surface-0"
                  : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200",
              )}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={totalCycles}
        step={0.001}
        value={position}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Scrub clock cycles"
        className="protocol-range w-full"
        style={{
          // Fill the track up to the thumb with the accent color.
          background: `linear-gradient(to right, rgb(var(--accent)) ${(position / (totalCycles || 1)) * 100}%, #27272a ${(position / (totalCycles || 1)) * 100}%)`,
        }}
      />

      {cycleLabels && (
        <div className="mt-2 flex justify-between">
          {cycleLabels.map((label, i) => (
            <span
              key={`${label}-${i}`}
              className={cn(
                "font-mono text-[10px] transition-colors",
                Math.floor(position) === i ? "text-accent" : "text-zinc-600",
              )}
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
