import { useEffect, useMemo, useRef } from "react";
import type { FrameTrace, ProtocolFrame, RegionKind } from "@/types/frame";

const REGION_COLOR: Record<RegionKind, string> = {
  idle: "#52525b",
  start: "#34d399",
  sof: "#34d399",
  stop: "#fb7185",
  data: "rgb(var(--accent))",
  addr: "#38bdf8",
  ack: "#4ade80",
  nack: "#f87171",
  parity: "#fbbf24",
  rw: "#c084fc",
  arb: "#f43f5e",
  ctrl: "#c084fc",
  crc: "#22d3ee",
  eof: "#94a3b8",
  delim: "#64748b",
};

const ROLE_COLOR: Record<FrameTrace["role"], string> = {
  data: "rgb(var(--accent))",
  clock: "#fbbf24",
  control: "#38bdf8",
  diff: "#f472b6",
  bus: "rgb(var(--accent))",
  node: "#a78bfa",
};

interface MultiWaveformProps {
  frame: ProtocolFrame;
  position: number;
}

/**
 * Stacked multi-trace logic analyser. Renders at a fixed per-sample width inside
 * a horizontal scroller so dense frames (e.g. a full CAN frame) stay legible
 * instead of cramming every label into one screen width; the playhead is kept
 * in view as playback advances.
 */
export function MultiWaveform({ frame, position }: MultiWaveformProps) {
  const { traces, regions, totalSamples } = frame;

  const padL = 64;
  const padR = 16;
  const bandH = 28;
  const rowH = 48;
  const pxPerSample = 26; // enough room for a per-bit label
  const W = Math.max(680, padL + padR + totalSamples * pxPerSample);
  const plotW = W - padL - padR;
  const cellW = plotW / totalSamples;
  const H = bandH + traces.length * rowH + 10;

  const xAt = (s: number) => padL + s * cellW;
  const playX = xAt(Math.min(position, totalSamples));
  const activeSample = Math.min(totalSamples - 1, Math.floor(position));

  // Keep the moving playhead within the visible scroll window (with a margin).
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const view = el.clientWidth;
    const max = el.scrollWidth - view;
    if (max <= 0) return;
    const margin = 80;
    if (playX < el.scrollLeft + margin) el.scrollLeft = Math.max(0, playX - margin);
    else if (playX > el.scrollLeft + view - margin) el.scrollLeft = Math.min(max, playX - view + margin);
  }, [playX]);

  const tracePaths = useMemo(
    () =>
      traces.map((t, ti) => {
        const top = bandH + ti * rowH;
        const yHi = top + 11;
        const yLo = top + rowH - 13;
        let d = "";
        if (t.range) {
          const [min, max] = t.range;
          const yOf = (v: number) => yLo - ((v - min) / (max - min)) * (yLo - yHi);
          t.samples.forEach((v, i) => {
            const x = xAt(i) + cellW / 2;
            d += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yOf(v).toFixed(1)} `;
          });
        } else {
          t.samples.forEach((v, i) => {
            const x0 = xAt(i);
            const x1 = xAt(i + 1);
            const y = v ? yHi : yLo;
            d += `${i === 0 ? `M ${x0} ${y}` : ` L ${x0} ${y}`} L ${x1} ${y}`;
          });
        }
        return { d, top, yHi, yLo };
      }),
    [traces, cellW, totalSamples],
  );

  return (
    <div ref={scrollRef} className="overflow-x-auto">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Protocol timing diagram">
        {/* Region band */}
        {regions.map((r, i) => {
          const x = xAt(r.start);
          const w = r.len * cellW;
          const isActive = activeSample >= r.start && activeSample < r.start + r.len;
          const color = REGION_COLOR[r.kind];
          return (
            <g key={i}>
              <rect
                x={x + 1}
                y={4}
                width={Math.max(0, w - 2)}
                height={bandH - 8}
                rx={4}
                fill={isActive ? color : "transparent"}
                fillOpacity={isActive ? 0.22 : 0}
                stroke={color}
                strokeOpacity={isActive ? 0.9 : 0.4}
              />
              <text
                x={x + w / 2}
                y={bandH - 9}
                textAnchor="middle"
                fontSize={10}
                className="font-mono"
                fill={isActive ? color : "#9ca3af"}
              >
                {r.label}
              </text>
              <line x1={x} y1={bandH} x2={x} y2={H - 4} stroke="#ffffff10" strokeWidth={1} />
            </g>
          );
        })}

        {/* Traces */}
        {traces.map((t, ti) => {
          const p = tracePaths[ti]!;
          const stroke = ROLE_COLOR[t.role];
          return (
            <g key={t.id}>
              <text x={8} y={p.top + rowH / 2} fontSize={11} className="font-mono" fill="#a1a1aa" dominantBaseline="middle">
                {t.name}
              </text>
              <line x1={padL} y1={p.yHi} x2={W - padR} y2={p.yHi} stroke="#27272a" strokeWidth={1} />
              <line x1={padL} y1={p.yLo} x2={W - padR} y2={p.yLo} stroke="#27272a" strokeWidth={1} />
              <path
                d={p.d}
                fill="none"
                stroke={stroke}
                strokeWidth={2.2}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 3px ${stroke})` }}
              />
            </g>
          );
        })}

        {/* Playhead */}
        <line x1={playX} y1={bandH - 2} x2={playX} y2={H - 4} stroke="#fafafa" strokeWidth={1.4} />
        <circle cx={playX} cy={bandH - 2} r={3} fill="#fafafa" />
      </svg>
    </div>
  );
}
