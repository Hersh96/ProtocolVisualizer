import type { LucideIcon } from "lucide-react";

/** Canonical identifiers for every supported protocol. */
export type ProtocolId = "gpio" | "dio" | "uart" | "spi" | "i2c" | "can";

export type Synchronicity = "Synchronous" | "Asynchronous" | "N/A";
export type Duplex = "Simplex" | "Half-duplex" | "Full-duplex" | "N/A";

/** The four data points rendered in every "Quick Specs" card. */
export interface QuickSpecs {
  wireCount: string;
  maxSpeed: string;
  synchronicity: Synchronicity;
  duplex: Duplex;
}

/** A single physical pin/line, used for diagram labels and hover tooltips. */
export interface PinInfo {
  /** Short silkscreen-style label, e.g. "MISO". */
  id: string;
  /** Human label, e.g. "Master In / Slave Out". */
  name: string;
  /** One-sentence physical function shown in the tooltip. */
  description: string;
  /** Drives the line color: data, clock, control, ground or power. */
  role: "data" | "clock" | "control" | "power" | "ground";
}

/** Static metadata describing a protocol (no animation/runtime state here). */
export interface ProtocolMeta {
  id: ProtocolId;
  name: string;
  longName: string;
  tagline: string;
  /** Accent attribute value applied to <html data-protocol>. */
  accentVar: ProtocolId;
  icon: LucideIcon;
  specs: QuickSpecs;
  pins: PinInfo[];
  /** Bullet summary shown in the info panel. */
  summary: string[];
  /** Whether the deep interactive engine is wired up yet. */
  status: "live" | "preview";
}

/** Discrete logic level used throughout the signal engine. */
export type Bit = 0 | 1;
