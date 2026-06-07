import type { ProtocolId } from "@/types/protocol";

/**
 * Schematic wiring diagrams for the Implement tab. Pure SVG, themed with the
 * active accent. Each shows how the parts are physically connected — the bit
 * that is hard to infer from a timing diagram alone (pull-ups, termination,
 * crossover, current-limit resistor, isolation).
 */

const ACCENT = "rgb(var(--accent))";
const WIRE = "#52525b";
const CHIP = "#16181d";
const EDGE = "#3f3f46";
const TXT = "#a1a1aa";
const GND = "#71717a";
const RAIL = "#fb7185";

/** Horizontal resistor zig-zag between x1 and x2 at height y. */
function resistorPath(x1: number, x2: number, y: number): string {
  const seg = (x2 - x1) / 6;
  return (
    `M ${x1} ${y} L ${x1 + seg} ${y} ` +
    `L ${x1 + seg * 1.5} ${y - 5} L ${x1 + seg * 2.5} ${y + 5} ` +
    `L ${x1 + seg * 3.5} ${y - 5} L ${x1 + seg * 4.5} ${y + 5} ` +
    `L ${x1 + seg * 5} ${y} L ${x2} ${y}`
  );
}

function Chip({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={CHIP} stroke={EDGE} />
      <text x={x + w / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="middle" fontSize={11} fill="#e4e4e7" className="font-mono">
        {label}
      </text>
    </g>
  );
}

function PinText({ x, y, t, anchor = "start" }: { x: number; y: number; t: string; anchor?: "start" | "end" | "middle" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fontSize={9.5} fill={TXT} className="font-mono">
      {t}
    </text>
  );
}

function led(x: number, y: number) {
  // Diode triangle + cathode bar pointing right (current flows L→R).
  return (
    <g>
      <polygon points={`${x},${y - 7} ${x},${y + 7} ${x + 12},${y}`} fill={ACCENT} fillOpacity={0.85} />
      <line x1={x + 12} y1={y - 8} x2={x + 12} y2={y + 8} stroke={ACCENT} strokeWidth={2} />
    </g>
  );
}

function GndSymbol({ x, y }: { x: number; y: number }) {
  return (
    <g stroke={GND} strokeWidth={1.5}>
      <line x1={x} y1={y} x2={x} y2={y + 6} />
      <line x1={x - 7} y1={y + 6} x2={x + 7} y2={y + 6} />
      <line x1={x - 4} y1={y + 9} x2={x + 4} y2={y + 9} />
      <line x1={x - 2} y1={y + 12} x2={x + 2} y2={y + 12} />
    </g>
  );
}

const SVG = (children: React.ReactNode) => (
  <svg viewBox="0 0 440 200" className="w-full" role="img" aria-label="Wiring diagram">
    {children}
  </svg>
);

/* --------------------------- per-protocol diagrams --------------------------- */

function GpioWiring() {
  const y = 80;
  return SVG(
    <>
      <Chip x={20} y={50} w={90} h={60} label="MCU" />
      <PinText x={112} y={y} t="PA5" />
      <line x1={134} y1={y} x2={170} y2={y} stroke={WIRE} strokeWidth={2} />
      <path d={resistorPath(170, 250, y)} fill="none" stroke={ACCENT} strokeWidth={2} />
      <PinText x={210} y={y - 14} t="330Ω" anchor="middle" />
      <line x1={250} y1={y} x2={290} y2={y} stroke={WIRE} strokeWidth={2} />
      {led(290, y)}
      <line x1={302} y1={y} x2={360} y2={y} stroke={WIRE} strokeWidth={2} />
      <line x1={360} y1={y} x2={360} y2={130} stroke={WIRE} strokeWidth={2} />
      <GndSymbol x={360} y={130} />
      <PinText x={300} y={y - 16} t="LED" />
    </>,
  );
}

function UartWiring() {
  return SVG(
    <>
      <Chip x={20} y={40} w={100} h={90} label="Device A" />
      <Chip x={320} y={40} w={100} h={90} label="Device B" />
      {/* TX -> RX */}
      <PinText x={124} y={60} t="TX" />
      <PinText x={316} y={75} t="RX" anchor="end" />
      <path d="M 122 60 L 220 60 L 220 75 L 318 75" fill="none" stroke={ACCENT} strokeWidth={2} />
      {/* RX <- TX (crossover) */}
      <PinText x={124} y={95} t="RX" />
      <PinText x={316} y={110} t="TX" anchor="end" />
      <path d="M 122 110 L 200 110 L 200 95 L 122 95 M 122 110 L 318 110" fill="none" stroke={ACCENT} strokeWidth={2} />
      <path d="M 318 110 L 240 110 L 240 95 L 122 95" fill="none" stroke={ACCENT} strokeWidth={2} />
      {/* GND */}
      <PinText x={124} y={125} t="GND" />
      <PinText x={316} y={125} t="GND" anchor="end" />
      <line x1={130} y1={125} x2={310} y2={125} stroke={GND} strokeWidth={1.5} strokeDasharray="3 3" />
      <text x={220} y={150} textAnchor="middle" fontSize={9} fill={TXT}>TX↔RX crossover · common GND</text>
    </>,
  );
}

function SpiWiring() {
  const lines = [
    { t: "SCK", y: 55, color: "#fbbf24", dir: "→" },
    { t: "MOSI", y: 78, color: ACCENT, dir: "→" },
    { t: "MISO", y: 101, color: ACCENT, dir: "←" },
    { t: "CS", y: 124, color: "#38bdf8", dir: "→" },
  ];
  return SVG(
    <>
      <Chip x={20} y={45} w={100} h={95} label="Controller" />
      <Chip x={320} y={45} w={100} h={95} label="Target" />
      {lines.map((l) => (
        <g key={l.t}>
          <line x1={122} y1={l.y} x2={318} y2={l.y} stroke={l.color} strokeWidth={2} />
          <PinText x={126} y={l.y - 8} t={l.t} />
          <text x={220} y={l.y - 6} textAnchor="middle" fontSize={10} fill={l.color}>{l.dir}</text>
        </g>
      ))}
      <text x={220} y={158} textAnchor="middle" fontSize={9} fill={TXT}>One CS per target · add more CS lines to fan out</text>
    </>,
  );
}

function I2cWiring() {
  return SVG(
    <>
      {/* Vcc rail */}
      <line x1={20} y1={28} x2={420} y2={28} stroke={RAIL} strokeWidth={2} />
      <PinText x={24} y={20} t="Vcc" />
      {/* pull-ups from Vcc to each bus line */}
      <path d="M 150 28 L 150 50" stroke={RAIL} strokeWidth={1.5} />
      <path d={vResistor(150, 50, 90)} fill="none" stroke={ACCENT} strokeWidth={2} />
      <PinText x={158} y={70} t="Rp" />
      <path d="M 200 28 L 200 50" stroke={RAIL} strokeWidth={1.5} />
      <path d={vResistor(200, 50, 90)} fill="none" stroke="#fbbf24" strokeWidth={2} />
      <PinText x={208} y={70} t="Rp" />
      {/* buses */}
      <line x1={40} y1={100} x2={420} y2={100} stroke={ACCENT} strokeWidth={2} />
      <line x1={40} y1={120} x2={420} y2={120} stroke="#fbbf24" strokeWidth={2} />
      <PinText x={40} y={92} t="SDA" />
      <PinText x={40} y={132} t="SCL" />
      <line x1={150} y1={90} x2={150} y2={100} stroke={ACCENT} strokeWidth={2} />
      <line x1={200} y1={90} x2={200} y2={120} stroke="#fbbf24" strokeWidth={2} />
      {/* devices tapping the bus */}
      {[
        { x: 60, label: "Ctrl" },
        { x: 200, label: "Dev 1" },
        { x: 330, label: "Dev 2" },
      ].map((d) => (
        <g key={d.label}>
          <Chip x={d.x} y={150} w={70} h={36} label={d.label} />
          <line x1={d.x + 18} y1={150} x2={d.x + 18} y2={100} stroke={ACCENT} strokeWidth={1.5} />
          <line x1={d.x + 50} y1={150} x2={d.x + 50} y2={120} stroke="#fbbf24" strokeWidth={1.5} />
        </g>
      ))}
    </>,
  );
}

function CanWiring() {
  return SVG(
    <>
      <Chip x={30} y={50} w={90} h={60} label="Node A" />
      <Chip x={320} y={50} w={90} h={60} label="Node B" />
      <text x={75} y={128} textAnchor="middle" fontSize={9} fill={TXT}>+ transceiver</text>
      <text x={365} y={128} textAnchor="middle" fontSize={9} fill={TXT}>+ transceiver</text>
      {/* CAN_H / CAN_L twisted pair */}
      <line x1={122} y1={70} x2={318} y2={70} stroke={ACCENT} strokeWidth={2} />
      <line x1={122} y1={90} x2={318} y2={90} stroke="#f472b6" strokeWidth={2} />
      <PinText x={150} y={62} t="CAN_H" />
      <PinText x={150} y={100} t="CAN_L" />
      {/* 120Ω terminators at both ends */}
      <path d={vResistor(122, 70, 20)} fill="none" stroke={GND} strokeWidth={2} />
      <PinText x={96} y={80} t="120Ω" anchor="end" />
      <path d={vResistor(318, 70, 20)} fill="none" stroke={GND} strokeWidth={2} />
      <PinText x={344} y={80} t="120Ω" />
      <text x={220} y={150} textAnchor="middle" fontSize={9} fill={TXT}>Differential pair · 120Ω at each physical end</text>
    </>,
  );
}

function DioWiring() {
  return SVG(
    <>
      {/* input side */}
      <PinText x={20} y={45} t="+24V" />
      <line x1={20} y1={55} x2={60} y2={55} stroke={RAIL} strokeWidth={2} />
      <circle cx={70} cy={55} r={3} fill={RAIL} />
      <line x1={73} y1={55} x2={95} y2={48} stroke={WIRE} strokeWidth={2} />
      <text x={60} y={38} fontSize={9} fill={TXT}>switch</text>
      <rect x={95} y={40} width={70} height={36} rx={5} fill={CHIP} stroke={EDGE} />
      <text x={130} y={58} textAnchor="middle" fontSize={9} fill={TXT} className="font-mono">opto</text>
      <line x1={165} y1={58} x2={210} y2={58} stroke={ACCENT} strokeWidth={2} />
      {/* controller */}
      <Chip x={210} y={40} w={80} h={120} label="DIO module" />
      {/* output side */}
      <line x1={290} y1={130} x2={340} y2={130} stroke={ACCENT} strokeWidth={2} />
      <circle cx={355} cy={130} r={14} fill="none" stroke={WIRE} strokeWidth={2} />
      <text x={355} y={130} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill={TXT}>load</text>
      <line x1={355} y1={144} x2={355} y2={165} stroke={WIRE} strokeWidth={2} />
      <GndSymbol x={355} y={165} />
      <PinText x={214} y={60} t="DI" />
      <PinText x={286} y={130} t="DO" anchor="end" />
      <text x={140} y={95} textAnchor="middle" fontSize={9} fill={TXT}>isolated 24V field</text>
    </>,
  );
}

/** Vertical resistor zig-zag from (x,y) downward `len` px. */
function vResistor(x: number, y: number, len: number): string {
  const seg = len / 6;
  return (
    `M ${x} ${y} L ${x} ${y + seg} ` +
    `L ${x - 5} ${y + seg * 1.5} L ${x + 5} ${y + seg * 2.5} ` +
    `L ${x - 5} ${y + seg * 3.5} L ${x + 5} ${y + seg * 4.5} ` +
    `L ${x} ${y + seg * 5} L ${x} ${y + len}`
  );
}

const DIAGRAMS: Record<ProtocolId, () => React.ReactNode> = {
  gpio: GpioWiring,
  dio: DioWiring,
  uart: UartWiring,
  spi: SpiWiring,
  i2c: I2cWiring,
  can: CanWiring,
};

const NOTES: Record<ProtocolId, string[]> = {
  gpio: [
    "Pin → series resistor (≈220–330 Ω) → LED anode; LED cathode → GND.",
    "For loads above the pin's current limit, switch them with a MOSFET instead.",
  ],
  dio: [
    "Field signals (often 24 V) pass through an optocoupler before reaching logic.",
    "Mind sink (NPN) vs source (PNP) wiring so the load actually switches.",
  ],
  uart: [
    "TX of each device wires to RX of the other (crossover).",
    "Grounds must be common. For a PC RS-232 port add a level shifter (e.g. MAX3232).",
  ],
  spi: [
    "SCK, MOSI and CS go controller→target; MISO returns target→controller.",
    "Each target needs its own CS line; SCK/MOSI/MISO can be shared.",
  ],
  i2c: [
    "SDA and SCL each need one pull-up to Vcc (≈4.7 kΩ @100 kHz, ≈2.2 kΩ @400 kHz).",
    "All devices tap the same two wires; every device is open-drain (pull-LOW only).",
  ],
  can: [
    "CAN_H/CAN_L are a differential twisted pair driven by transceivers.",
    "Terminate with 120 Ω across H–L at each physical end of the bus.",
  ],
};

export function WiringDiagram({ protocol }: { protocol: ProtocolId }) {
  const Diagram = DIAGRAMS[protocol];
  return (
    <div className="rounded-xl border border-white/10 bg-surface-1 p-4">
      <div className="bg-blueprint rounded-lg border border-white/5 p-2">{Diagram()}</div>
      <ul className="mt-3 space-y-1.5">
        {NOTES[protocol].map((n) => (
          <li key={n} className="flex gap-2 text-xs leading-snug text-zinc-400">
            <span className="mt-1.5 h-1 w-1 flex-none rounded-full bg-accent" aria-hidden />
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}
