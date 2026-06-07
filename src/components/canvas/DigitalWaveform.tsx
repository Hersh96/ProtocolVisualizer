import { useMemo } from "react";
import type { Bit } from "@/types/protocol";

interface DigitalWaveformProps {
  bits: Bit[];
  /** Continuous playhead position in cycle units (0..bits.length). */
  position: number;
  /** Optional captions under each bit cell. */
  labels?: string[];
  height?: number;
}

/**
 * Oscilloscope-style digital trace. Renders a HIGH/LOW step waveform for a bit
 * sequence and a live playhead. Pure SVG + memoised path string so it stays
 * cheap to re-render every animation frame.
 */
export function DigitalWaveform({ bits, position, labels, height = 96 }: DigitalWaveformProps) {
  const W = 600;
  const H = height;
  const padX = 8;
  const padY = 18;
  const cell = (W - padX * 2) / bits.length;
  const yHigh = padY;
  const yLow = H - padY;

  const path = useMemo(() => {
    let d = "";
    bits.forEach((b, i) => {
      const x0 = padX + i * cell;
      const x1 = x0 + cell;
      const y = b ? yHigh : yLow;
      if (i === 0) {
        d += `M ${x0} ${y}`;
      } else {
        // vertical edge to the new level, then horizontal across the cell
        d += ` L ${x0} ${y}`;
      }
      d += ` L ${x1} ${y}`;
    });
    return d;
  }, [bits, cell, yHigh, yLow]);

  const playX = padX + Math.min(position, bits.length) * cell;
  const activeIndex = Math.min(bits.length - 1, Math.floor(position));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label="Digital signal waveform"
      preserveAspectRatio="none"
    >
      {/* Rails */}
      <line x1={padX} y1={yHigh} x2={W - padX} y2={yHigh} stroke="#27272a" strokeWidth={1} />
      <line x1={padX} y1={yLow} x2={W - padX} y2={yLow} stroke="#27272a" strokeWidth={1} />

      {/* Cell separators + active cell highlight */}
      {bits.map((_, i) => (
        <g key={i}>
          {i === activeIndex && (
            <rect
              x={padX + i * cell}
              y={yHigh - 6}
              width={cell}
              height={yLow - yHigh + 12}
              fill="rgb(var(--accent) / 0.08)"
            />
          )}
          <line
            x1={padX + i * cell}
            y1={yHigh - 6}
            x2={padX + i * cell}
            y2={yLow + 6}
            stroke="#ffffff10"
            strokeWidth={1}
          />
        </g>
      ))}

      {/* Waveform trace */}
      <path
        d={path}
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 4px rgb(var(--accent) / 0.6))" }}
      />

      {/* Bit labels */}
      {labels &&
        labels.map((l, i) => (
          <text
            key={i}
            x={padX + i * cell + cell / 2}
            y={H - 4}
            textAnchor="middle"
            className="font-mono"
            fontSize={10}
            fill={i === activeIndex ? "rgb(var(--accent))" : "#52525b"}
          >
            {l}
          </text>
        ))}

      {/* Playhead */}
      <line x1={playX} y1={2} x2={playX} y2={H - 12} stroke="#fafafa" strokeWidth={1.5} />
      <circle cx={playX} cy={2} r={3} fill="#fafafa" />
    </svg>
  );
}
