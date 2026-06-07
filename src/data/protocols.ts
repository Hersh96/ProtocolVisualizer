import { Cpu, Radio, Network, Zap, GitBranch, ToggleLeft } from "lucide-react";
import type { ProtocolMeta, ProtocolId } from "@/types/protocol";

/**
 * Single source of truth for protocol metadata, specs and pin descriptions.
 * Specs are intentionally written as approachable ranges rather than absolute
 * maxima — these are teaching cards, not a datasheet.
 */
export const PROTOCOLS: Record<ProtocolId, ProtocolMeta> = {
  gpio: {
    id: "gpio",
    name: "GPIO",
    longName: "General-Purpose Input / Output",
    tagline: "The single programmable pin",
    accentVar: "gpio",
    icon: Cpu,
    status: "live",
    specs: {
      wireCount: "1 per pin (+ GND)",
      maxSpeed: "Up to ~100 MHz toggle",
      synchronicity: "N/A",
      duplex: "Simplex",
    },
    pins: [
      { id: "PIN", name: "GPIO Pin", description: "A single line the MCU drives HIGH (Vcc) or LOW (GND), or reads as an input.", role: "data" },
      { id: "GND", name: "Ground", description: "Common 0 V reference shared by every device on the board.", role: "ground" },
    ],
    summary: [
      "A GPIO is a software-controllable pin that is either an output (you set the level) or an input (you read the level).",
      "As an output it sources/sinks current to drive LEDs, relays or transistors.",
      "Push-pull outputs actively drive both HIGH and LOW; open-drain outputs only pull LOW and need a pull-up.",
    ],
  },

  dio: {
    id: "dio",
    name: "DIO",
    longName: "Digital I/O",
    tagline: "Banks of discrete on/off lines",
    accentVar: "dio",
    icon: ToggleLeft,
    status: "live",
    specs: {
      wireCount: "1 per channel",
      maxSpeed: "Application-limited",
      synchronicity: "N/A",
      duplex: "Simplex",
    },
    pins: [
      { id: "DI", name: "Digital Input", description: "Reads an external logic level (e.g. a switch or sensor output) as 0 or 1.", role: "data" },
      { id: "DO", name: "Digital Output", description: "Drives an external logic level to control an actuator, LED or downstream logic.", role: "data" },
      { id: "GND", name: "Ground", description: "Common 0 V reference for all digital channels.", role: "ground" },
    ],
    summary: [
      "Digital I/O generalises the GPIO concept to banks of discrete on/off lines, common on PLCs and DAQ cards.",
      "Each channel is independently HIGH or LOW; there is no clock and no framing.",
      "Often buffered/optically isolated to interface noisy industrial 24 V signals with 3.3 V logic.",
    ],
  },

  uart: {
    id: "uart",
    name: "UART",
    longName: "Universal Async Receiver / Transmitter",
    tagline: "Two wires, no shared clock",
    accentVar: "uart",
    icon: Radio,
    status: "live",
    specs: {
      wireCount: "2 (TX, RX)",
      maxSpeed: "Typ. 115.2 kbps – 3 Mbps",
      synchronicity: "Asynchronous",
      duplex: "Full-duplex",
    },
    pins: [
      { id: "TX", name: "Transmit", description: "Sends serial data out. Connects to the other device's RX (crossover).", role: "data" },
      { id: "RX", name: "Receive", description: "Receives serial data in. Connects to the other device's TX (crossover).", role: "data" },
      { id: "GND", name: "Ground", description: "Shared reference — both devices must agree on 0 V.", role: "ground" },
    ],
    summary: [
      "UART has no clock line; both sides pre-agree on a baud rate and sample bits by timing.",
      "A frame is: idle-HIGH line → START bit (LOW) → 5–9 data bits (LSB first) → optional PARITY → STOP bit(s) (HIGH).",
      "TX↔RX must cross over, and grounds must be common for the levels to be meaningful.",
    ],
  },

  spi: {
    id: "spi",
    name: "SPI",
    longName: "Serial Peripheral Interface",
    tagline: "Fast, full-duplex, clocked",
    accentVar: "spi",
    icon: Zap,
    status: "live",
    specs: {
      wireCount: "4 (MOSI, MISO, SCK, CS)",
      maxSpeed: "Tens of MHz (50+ MHz)",
      synchronicity: "Synchronous",
      duplex: "Full-duplex",
    },
    pins: [
      { id: "SCK", name: "Serial Clock", description: "Controller-generated clock that times every bit on MOSI and MISO.", role: "clock" },
      { id: "MOSI", name: "Master Out / Slave In", description: "Data line from controller to target, shifted out on a clock edge.", role: "data" },
      { id: "MISO", name: "Master In / Slave Out", description: "Data line from target back to controller, sampled on a clock edge.", role: "data" },
      { id: "CS", name: "Chip Select", description: "Active-LOW line that selects one target; pulling it LOW starts a transaction.", role: "control" },
    ],
    summary: [
      "SPI is synchronous: the controller drives SCK so no agreed baud rate is needed.",
      "Full-duplex — MOSI and MISO shift simultaneously on opposite clock edges (set by CPOL/CPHA mode).",
      "Each target needs its own Chip Select, so wiring grows with device count.",
    ],
  },

  i2c: {
    id: "i2c",
    name: "I²C",
    longName: "Inter-Integrated Circuit",
    tagline: "Two wires, many addressable devices",
    accentVar: "i2c",
    icon: Network,
    status: "live",
    specs: {
      wireCount: "2 (SDA, SCL)",
      maxSpeed: "100k / 400k / 3.4M (HS)",
      synchronicity: "Synchronous",
      duplex: "Half-duplex",
    },
    pins: [
      { id: "SDA", name: "Serial Data", description: "Open-drain bidirectional data line, idle HIGH via a pull-up resistor.", role: "data" },
      { id: "SCL", name: "Serial Clock", description: "Open-drain clock line driven by the controller, idle HIGH via a pull-up.", role: "clock" },
      { id: "Rp", name: "Pull-up Resistors", description: "Resistors to Vcc that pull SDA/SCL HIGH; devices only ever pull LOW.", role: "power" },
    ],
    summary: [
      "I²C shares just two open-drain wires across many devices selected by a 7-bit address.",
      "Pull-up resistors define the idle-HIGH state; any device can pull a line LOW (wired-AND).",
      "Sequence: START (SDA falls while SCL HIGH) → address+R/W → ACK → data bytes+ACKs → STOP.",
    ],
  },

  can: {
    id: "can",
    name: "CAN",
    longName: "Controller Area Network",
    tagline: "Robust differential bus",
    accentVar: "can",
    icon: GitBranch,
    status: "live",
    specs: {
      wireCount: "2 (CAN_H, CAN_L)",
      maxSpeed: "1 Mbps (CAN) / 8 Mbps (FD)",
      synchronicity: "Asynchronous",
      duplex: "Half-duplex",
    },
    pins: [
      { id: "CAN_H", name: "CAN High", description: "Differential line that rises during a dominant bit; pairs with CAN_L.", role: "data" },
      { id: "CAN_L", name: "CAN Low", description: "Differential line that falls during a dominant bit; pairs with CAN_H.", role: "data" },
      { id: "120Ω", name: "Termination", description: "120 Ω resistors at each bus end prevent reflections on the twisted pair.", role: "power" },
    ],
    summary: [
      "CAN is a multi-master differential bus — noise hits both wires equally and cancels out.",
      "Dominant (0) bits override recessive (1) bits, enabling non-destructive bit-wise arbitration.",
      "The lowest message ID wins arbitration and keeps transmitting; losers back off and retry.",
    ],
  },
};

/** Sidebar/tab order. */
export const PROTOCOL_ORDER: ProtocolId[] = ["gpio", "dio", "uart", "spi", "i2c", "can"];

export const getProtocol = (id: ProtocolId): ProtocolMeta => PROTOCOLS[id];
