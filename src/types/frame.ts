/** Signal-trace + framing model shared by the clocked/serial protocol engines. */

export type SignalRole = "data" | "clock" | "control" | "diff" | "node" | "bus";

export type RegionKind =
  | "idle"
  | "start"
  | "stop"
  | "data"
  | "addr"
  | "ack"
  | "nack"
  | "parity"
  | "rw"
  | "arb"
  | "sof"
  | "ctrl"
  | "crc"
  | "eof"
  | "delim";

/** A labelled span of samples, e.g. the START bit or an address bit. */
export interface FrameRegion {
  start: number;
  len: number;
  label: string;
  kind: RegionKind;
  note?: string;
}

/** One horizontal trace on the scope (a single physical line). */
export interface FrameTrace {
  id: string;
  name: string;
  role: SignalRole;
  /** Per-sample values. Digital → 0/1; analog → engineering units (e.g. volts). */
  samples: number[];
  /** Y range for analog traces; omitted ⇒ digital 0..1 step rendering. */
  range?: [number, number];
  /** Format for the value readout (e.g. "V"). */
  unitLabel?: string;
}

/** A complete, scrubbable transmission for one protocol/configuration. */
export interface ProtocolFrame {
  totalSamples: number;
  /** Samples per labelled bit cell (grid spacing / clocked = 2, async = 1). */
  unit: number;
  traces: FrameTrace[];
  regions: FrameRegion[];
  /** The trace id that carries the primary payload (drives the traveling token). */
  primaryTraceId: string;
  /** One-line summary of what is being transmitted. */
  caption: string;
}
