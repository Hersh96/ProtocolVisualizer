import type { ProtocolFrame, FrameRegion } from "@/types/frame";

/**
 * Hand-authored, technically-accurate sample data for each protocol's timing
 * diagram. Clocked protocols use 2 samples per bit (clock low/high phase) so a
 * real clock edge is visible; UART/CAN are NRZ and use 1 sample per bit.
 *
 * These arrays are the single source of truth behind both the animated block
 * diagram and the oscilloscope waveform, so the two views can never disagree.
 */

const repeat = (v: number, n: number): number[] => Array.from({ length: n }, () => v);

/* ----------------------------------------------------------------------- *
 * UART — transmitting ASCII 'C' (0x43), LSB-first, idle-HIGH.
 * 0x43 = 0b0100_0011 → LSB→MSB data bits: 1,1,0,0,0,0,1,0
 * ----------------------------------------------------------------------- */
const UART_DATA = [1, 1, 0, 0, 0, 0, 1, 0]; // d0..d7, LSB first

function uartFrame(parity: "none" | "even"): ProtocolFrame {
  // total set bits in the data word → even parity makes the count even.
  const ones = UART_DATA.reduce((a, b) => a + b, 0);
  const parityBit = ones % 2 === 0 ? 0 : 1; // even parity
  const tx: number[] = [1, 0, ...UART_DATA]; // idle, START(0), data
  const regions: FrameRegion[] = [
    { start: 0, len: 1, label: "IDLE", kind: "idle", note: "Line rests HIGH between frames." },
    { start: 1, len: 1, label: "START", kind: "start", note: "Pulled LOW for one bit; the receiver locks its sampling clock to this falling edge." },
    ...UART_DATA.map((_, i) => ({ start: 2 + i, len: 1, label: `D${i}`, kind: "data" as const, note: i === 0 ? "Data is sent LSB-first." : undefined })),
  ];
  let idx = 2 + UART_DATA.length;
  if (parity === "even") {
    tx.push(parityBit);
    regions.push({ start: idx, len: 1, label: "PAR", kind: "parity", note: `Even parity ⇒ bit = ${parityBit} so the total number of 1s is even.` });
    idx += 1;
  }
  tx.push(1, 1); // STOP + return to idle
  regions.push({ start: idx, len: 1, label: "STOP", kind: "stop", note: "Line returns HIGH for ≥1 bit to frame the byte." });
  regions.push({ start: idx + 1, len: 1, label: "IDLE", kind: "idle" });

  return {
    totalSamples: tx.length,
    unit: 1,
    primaryTraceId: "TX",
    caption: `8${parity === "even" ? "E" : "N"}1 frame · byte 0x43 ('C')`,
    traces: [
      { id: "TX", name: "TX", role: "data", samples: tx },
      { id: "RX", name: "RX (idle)", role: "data", samples: repeat(1, tx.length) },
    ],
    regions,
  };
}

/* ----------------------------------------------------------------------- *
 * SPI — Mode 0 (CPOL=0, CPHA=0), 2 samples/bit.
 * MOSI = 0xA5 (1010_0101), MISO = 0x3C (0011_1100), both MSB-first.
 * Data is sampled on the rising SCK edge (start of each bit's high phase).
 * ----------------------------------------------------------------------- */
const SPI_MOSI = [1, 0, 1, 0, 0, 1, 0, 1]; // b7..b0 of 0xA5
const SPI_MISO = [0, 0, 1, 1, 1, 1, 0, 0]; // b7..b0 of 0x3C

function spiFrame(): ProtocolFrame {
  const cs = [1, 1, ...repeat(0, 16), 1, 1];
  const sck = [0, 0];
  const mosi = [0, 0];
  const miso = [0, 0];
  const regions: FrameRegion[] = [
    { start: 0, len: 2, label: "CS↓", kind: "start", note: "Controller pulls CS LOW to select the target and begin the transfer." },
  ];
  for (let k = 0; k < 8; k++) {
    sck.push(0, 1); // idle-low clock, rising edge mid-bit
    mosi.push(SPI_MOSI[k]!, SPI_MOSI[k]!);
    miso.push(SPI_MISO[k]!, SPI_MISO[k]!);
    regions.push({
      start: 2 + k * 2,
      len: 2,
      label: `b${7 - k}`,
      kind: "data",
      note: `MOSI=${SPI_MOSI[k]}, MISO=${SPI_MISO[k]} — both lines shift on the same clock; sampled on the rising edge.`,
    });
  }
  sck.push(0, 0);
  mosi.push(0, 0);
  miso.push(0, 0);
  regions.push({ start: 18, len: 2, label: "CS↑", kind: "stop", note: "CS returns HIGH; the target releases MISO." });

  return {
    totalSamples: cs.length,
    unit: 2,
    primaryTraceId: "MOSI",
    caption: "Mode 0 · MOSI 0xA5 out, MISO 0x3C in (full-duplex)",
    traces: [
      { id: "CS", name: "CS", role: "control", samples: cs },
      { id: "SCK", name: "SCK", role: "clock", samples: sck },
      { id: "MOSI", name: "MOSI", role: "data", samples: mosi },
      { id: "MISO", name: "MISO", role: "data", samples: miso },
    ],
    regions,
  };
}

/* ----------------------------------------------------------------------- *
 * I2C — write transaction to 7-bit address 0x3A, 2 samples/bit.
 * START → A6..A0 (011_1010) → R/W=0 → ACK(0) → STOP.
 * SDA changes only while SCL is LOW; START/STOP are the exceptions (SDA moves
 * while SCL is HIGH).
 * ----------------------------------------------------------------------- */
// A6..A0 (0x3A) + R/W=0 + ACK=0, then DATA byte 0x5C (0101_1100) + ACK=0.
const I2C_ADDR = [0, 1, 1, 1, 0, 1, 0]; // A6..A0
const I2C_DATA = [0, 1, 0, 1, 1, 1, 0, 0]; // D7..D0 of 0x5C

function i2cFrame(): ProtocolFrame {
  const scl: number[] = [1, 1]; // START: SCL held HIGH
  const sda: number[] = [1, 0]; // SDA falls while SCL HIGH
  const regions: FrameRegion[] = [
    { start: 0, len: 2, label: "START", kind: "start", note: "SDA falls while SCL is HIGH — the only time SDA may change during SCL-HIGH." },
  ];

  // Helper: clock out one bit (2 samples) and tag a region at the current index.
  const clockBit = (v: number, label: string, kind: FrameRegion["kind"], note?: string) => {
    const start = scl.length;
    scl.push(0, 1); // data set during LOW, valid during HIGH
    sda.push(v, v);
    regions.push({ start, len: 2, label, kind, note });
  };

  I2C_ADDR.forEach((v, i) => clockBit(v, `A${6 - i}`, "addr", i === 0 ? "7-bit address, MSB first." : undefined));
  clockBit(0, "R/W", "rw", "0 = write, 1 = read.");
  clockBit(0, "ACK", "ack", "The addressed target pulls SDA LOW to acknowledge the address byte.");
  I2C_DATA.forEach((v, i) => clockBit(v, `D${7 - i}`, "data", i === 0 ? "Data byte 0x5C, MSB first." : undefined));
  clockBit(0, "ACK", "ack", "Receiver ACKs the data byte. (On a read, the controller NACKs the last byte instead.)");

  const stopStart = scl.length;
  scl.push(1, 1); // STOP: SCL HIGH
  sda.push(0, 1); // SDA rises while SCL HIGH
  regions.push({ start: stopStart, len: 2, label: "STOP", kind: "stop", note: "SDA rises while SCL is HIGH — releases the bus for other controllers." });

  return {
    totalSamples: scl.length,
    unit: 2,
    primaryTraceId: "SDA",
    caption: "Write 0x5C to addr 0x3A · START → addr+R/W → ACK → data → ACK → STOP",
    traces: [
      { id: "SCL", name: "SCL", role: "clock", samples: scl },
      { id: "SDA", name: "SDA", role: "data", samples: sda },
    ],
    regions,
  };
}

/* ----------------------------------------------------------------------- *
 * CAN — bit-wise arbitration on the 11-bit identifier (NRZ, 1 sample/bit).
 * Node A ID = 0x123, Node B ID = 0x121. Dominant (0) overrides recessive (1).
 * They agree until ID bit 1, where B sends 0 and A sends 1: A reads back a
 * dominant bit it didn't send, loses arbitration, and backs off.
 * ----------------------------------------------------------------------- */
const ID_A = [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1]; // 0x123, bits 10..0
const ID_B = [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1]; // 0x121, bits 10..0
const DIVERGE = ID_A.findIndex((b, i) => b !== ID_B[i]); // index 9 → ID bit 1

// Standard data-frame fields that follow the 11-bit identifier (winner's frame).
// RTR=0 (data), IDE=0 (standard), r0=0, DLC=1 (one data byte), DATA=0xAD,
// then a 15-bit CRC, CRC delimiter, ACK slot, ACK delimiter and 7-bit EOF.
const CAN_DLC = [0, 0, 0, 1]; // DLC = 1
const CAN_DATA = [1, 0, 1, 0, 1, 1, 0, 1]; // 0xAD, MSB first
const CAN_CRC = [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1]; // representative CRC-15

function canFrame(arbitration: boolean): ProtocolFrame {
  // Bus = wired-AND of active transmitters; once A loses it stops driving.
  const bus = [0, ...ID_B]; // SOF + winner (B)
  const nodeA = [0, ...ID_A.map((b, i) => (i >= DIVERGE ? 1 : b))]; // recessive after losing
  const nodeB = [0, ...ID_B];

  const regions: FrameRegion[] = [
    { start: 0, len: 1, label: "SOF", kind: "sof", note: "Start-of-frame: a single dominant (0) bit that wakes the bus." },
    ...ID_B.map((_, i) => {
      const isDiverge = i === DIVERGE;
      return {
        start: 1 + i,
        len: 1,
        label: `ID${10 - i}`,
        kind: isDiverge ? ("arb" as const) : ("addr" as const),
        note: isDiverge
          ? "Node A sends recessive (1) but reads dominant (0) → A loses arbitration and stops. Lower ID = higher priority."
          : undefined,
      };
    }),
  ];

  // Append the remainder of the winning node's frame to bus + node B.
  const appendField = (bits: number[], label: string, kind: FrameRegion["kind"], note?: string) => {
    const start = bus.length;
    bits.forEach((b) => {
      bus.push(b);
      nodeB.push(b);
      nodeA.push(1); // A already lost; it idles recessive
    });
    regions.push({ start, len: bits.length, label, kind, note });
  };

  appendField([0], "RTR", "ctrl", "Dominant for a data frame (recessive ⇒ remote request).");
  appendField([0], "IDE", "ctrl", "0 = standard 11-bit identifier.");
  appendField([0], "r0", "ctrl", "Reserved bit, sent dominant.");
  appendField(CAN_DLC, "DLC=1", "ctrl", "Data Length Code: 1 data byte follows.");
  appendField(CAN_DATA, "DATA 0xAD", "data", "Payload byte, MSB first.");
  appendField(CAN_CRC, "CRC-15", "crc", "15-bit CRC over the frame; receivers verify it. (Bit-stuffing inserts an opposite bit after 5 identical bits — omitted here for clarity.)");
  appendField([1], "CRCΔ", "delim", "Recessive CRC delimiter.");
  appendField([0], "ACK", "ack", "Transmitter sends recessive; any node that received the frame correctly pulls this slot dominant.");
  appendField([1], "ACKΔ", "delim", "Recessive ACK delimiter.");
  appendField([1, 1, 1, 1, 1, 1, 1], "EOF", "eof", "7 recessive bits end the frame.");

  const canH = bus.map((b) => (b === 0 ? 3.5 : 2.5));
  const canL = bus.map((b) => (b === 0 ? 1.5 : 2.5));

  const traces = arbitration
    ? [
        { id: "A", name: "Node A 0x123", role: "node" as const, samples: nodeA },
        { id: "B", name: "Node B 0x121", role: "node" as const, samples: nodeB },
        { id: "BUS", name: "Bus (logical)", role: "bus" as const, samples: bus },
        { id: "CANH", name: "CAN_H", role: "diff" as const, samples: canH, range: [0, 5] as [number, number], unitLabel: "V" },
        { id: "CANL", name: "CAN_L", role: "diff" as const, samples: canL, range: [0, 5] as [number, number], unitLabel: "V" },
      ]
    : [
        { id: "BUS", name: "Bus (logical)", role: "bus" as const, samples: bus },
        { id: "CANH", name: "CAN_H", role: "diff" as const, samples: canH, range: [0, 5] as [number, number], unitLabel: "V" },
        { id: "CANL", name: "CAN_L", role: "diff" as const, samples: canL, range: [0, 5] as [number, number], unitLabel: "V" },
      ];

  return {
    totalSamples: bus.length,
    unit: 1,
    primaryTraceId: "BUS",
    caption: arbitration
      ? "Arbitration: 0x121 (B) beats 0x123 (A), then B's full frame"
      : "Full standard frame · ID 0x121 · DLC 1 · data 0xAD · CRC · ACK · EOF",
    traces,
    regions,
  };
}

/** Frame registry keyed by protocol + variant. */
export const FRAMES = {
  uart: { none: uartFrame("none"), even: uartFrame("even") },
  spi: { default: spiFrame() },
  i2c: { default: i2cFrame() },
  can: { single: canFrame(false), arb: canFrame(true) },
} as const;
