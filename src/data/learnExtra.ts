import type { LearnSection } from "@/data/learn";
import type { ProtocolId } from "@/types/protocol";

export interface ParamRow {
  label: string;
  value: string;
}

export interface ExtraInfo {
  /** Quick-reference parameter table. */
  params: ParamRow[];
  /** Deeper-dive sections appended to "How it works". */
  sections: LearnSection[];
}

/**
 * Additive deep-dive content kept separate from learn.ts so the (numerous,
 * escape-sensitive) code samples there are never touched. LearnContent merges
 * these sections after the base ones and renders the params table.
 */
export const LEARN_EXTRA: Record<ProtocolId, ExtraInfo> = {
  gpio: {
    params: [
      { label: "Logic levels", value: "0 / 3.3 V or 0 / 5 V (V_IH / V_IL thresholds)" },
      { label: "Pin current", value: "~8–20 mA per pin (lower per-port total)" },
      { label: "Output stage", value: "Push-pull or open-drain" },
      { label: "Internal pulls", value: "Selectable pull-up / pull-down" },
      { label: "Pin muxing", value: "Shared with peripherals via alt-function regs" },
    ],
    sections: [
      {
        title: "Drive strength & slew rate",
        paragraphs: [
          "Many MCUs let you tune a pin's drive strength (how much current the output stage delivers) and slew rate (how fast the edge transitions). Faster edges give cleaner timing on fast buses but radiate more EMI and can ring on long PCB traces; slower edges are quieter.",
          "Rule of thumb: use the lowest drive/slew that still meets your timing. For a blinking LED, minimum is fine; for a 40 MHz SPI clock you want higher drive so the edge is crisp at the far end.",
        ],
      },
      {
        title: "Input synchronisation & metastability",
        paragraphs: [
          "An external signal is asynchronous to the MCU's clock. If a clocked peripheral samples it right at a transition, the flip-flop can go metastable (a momentarily undefined level). The standard fix is a two-flip-flop synchroniser: pass the input through two cascaded registers so any metastable state settles before use.",
          "For edge events, prefer a hardware interrupt configured for the correct edge (rising/falling/both) over polling, and still debounce mechanical sources.",
        ],
      },
      {
        title: "Alternate functions (pin mux)",
        paragraphs: [
          "A physical pin is multiplexed between plain GPIO and several peripheral roles (UART TX, SPI SCK, a timer channel, an ADC input…). You pick the role in an alternate-function/mux register. Two peripherals that need the same pin cannot be used at once — consult the datasheet's pin-mux table when planning a board.",
        ],
      },
    ],
  },

  dio: {
    params: [
      { label: "Field voltage", value: "Commonly 24 V DC (industrial)" },
      { label: "Isolation", value: "Optocoupler / galvanic, per channel" },
      { label: "Wiring", value: "Sink (NPN) or source (PNP)" },
      { label: "Input types", value: "IEC 61131-2 Type 1 / 2 / 3 thresholds" },
      { label: "Channels", value: "Banked, independently addressable" },
    ],
    sections: [
      {
        title: "Standardised input thresholds",
        paragraphs: [
          "IEC 61131-2 defines digital-input types so a sensor and a PLC agree on what counts as ON/OFF at 24 V. Type 1 accepts a wide OFF band (useful for 2-wire proximity sensors with leakage); Type 3 is tighter. Matching the type avoids a leaky sensor being read as a false ON.",
        ],
      },
      {
        title: "Wetting current & contact reliability",
        paragraphs: [
          "Dry mechanical contacts develop oxide films. A small deliberate 'wetting' current (a few mA) through the contact punches through the film so the input reads reliably. Some DIO inputs provide this; very low-power inputs may not, and need gold contacts instead.",
        ],
      },
      {
        title: "Sink vs source, concretely",
        paragraphs: [
          "A sourcing (PNP) output supplies +24 V to the load, whose other end goes to 0 V. A sinking (NPN) output connects the load's low side to 0 V while the load's high side sits at +24 V. Mixing a PNP sensor with an NPN input (or vice-versa) leaves the load half-biased and unreliable — match the convention end to end.",
        ],
      },
    ],
  },

  uart: {
    params: [
      { label: "Typical config", value: "115200 8N1 (8 data, no parity, 1 stop)" },
      { label: "Baud tolerance", value: "≈ ±2–3 % accumulated per frame" },
      { label: "Oversampling", value: "Usually 16× (sample mid-bit)" },
      { label: "Wires", value: "TX, RX, GND (+ RTS/CTS optional)" },
      { label: "Levels", value: "TTL (MCU) or ±3…15 V RS-232 (needs MAX3232)" },
    ],
    sections: [
      {
        title: "Baud & sampling math",
        paragraphs: [
          "Bit time = 1 / baud. At 115200 baud each bit is ~8.68 µs. The receiver has no clock, so it oversamples the line (commonly 16× the baud) and samples each bit near its centre, starting 1.5 bit-times after the START falling edge.",
          "Error budget: over a 10-bit frame (start + 8 + stop) the two clocks must stay within half a bit by the last bit, i.e. < 0.5 / 10 = 5 % combined — in practice each end is kept under ~2 % so margins, jitter and the half-bit offset still fit.",
        ],
      },
      {
        title: "Errors: framing, parity & break",
        paragraphs: [
          "A framing error is flagged when the STOP bit isn't HIGH where expected — almost always a baud mismatch or noise. A parity error means the received parity bit disagrees with the data. A break is the line held LOW longer than a full frame, often used as an out-of-band signal or seen on a disconnected/again-powered link.",
        ],
      },
      {
        title: "RS-485 & multidrop",
        paragraphs: [
          "For long runs or many nodes, the same UART framing is carried over RS-485: a differential pair, half-duplex, with each transceiver's driver enabled (DE) only while transmitting. Add bias and 120 Ω termination at the ends. A 9th 'address' bit (or 9-bit mode) lets a controller wake one addressed node on a shared line.",
        ],
      },
    ],
  },

  spi: {
    params: [
      { label: "Modes", value: "0–3, set by CPOL & CPHA" },
      { label: "Bit order", value: "MSB-first typical (configurable)" },
      { label: "Clock", value: "Controller-driven, tens of MHz" },
      { label: "Select", value: "One active-LOW CS per target" },
      { label: "Variants", value: "Standard, 3-wire, Dual / Quad (flash)" },
    ],
    sections: [
      {
        title: "The four modes in full",
        paragraphs: [
          "CPOL picks the idle clock level; CPHA picks which edge samples data. Mode 0 = CPOL 0 / CPHA 0: clock idles LOW, data sampled on the rising (leading) edge. Mode 1 = 0 / 1: idle LOW, sample on falling. Mode 2 = 1 / 0: idle HIGH, sample on falling (leading). Mode 3 = 1 / 1: idle HIGH, sample on rising.",
          "The data line must be stable before the sampling edge and is changed on the opposite edge. Controller and target must agree on the mode or every bit lands half a clock off — the most common SPI bring-up bug.",
        ],
      },
      {
        title: "Topologies: independent CS vs daisy-chain",
        paragraphs: [
          "The usual wiring shares SCK/MOSI/MISO and gives each target its own CS, so wiring grows by one line per device. A daisy-chain instead feeds one device's output into the next's input and shifts a long word through all of them with a single CS — fewer pins, but every device clocks every byte.",
        ],
      },
      {
        title: "Timing budget at speed",
        paragraphs: [
          "As SCK rises into the tens of MHz, setup/hold times, PCB trace delay, and especially level shifters or long ribbon cables eat into the budget. If reads are flaky at high speed, halve the clock; many sensors that are rated for 10 MHz only work at 10 MHz on a short, clean trace.",
        ],
      },
    ],
  },

  i2c: {
    params: [
      { label: "Speeds", value: "100 k / 400 k / 1 M / 3.4 M Hz" },
      { label: "Pull-ups", value: "≈4.7 kΩ @100 k, ≈2.2 kΩ @400 k" },
      { label: "Bus capacitance", value: "≤ 400 pF (standard limit)" },
      { label: "Address", value: "7-bit (0x08–0x77 usable) or 10-bit" },
      { label: "Lines", value: "SDA, SCL — both open-drain" },
    ],
    sections: [
      {
        title: "Rise time & the pull-up tradeoff",
        paragraphs: [
          "Because lines are open-drain, the HIGH edge is an RC curve: the pull-up resistor charges the bus capacitance. Rise time ≈ 0.85 · R · C. The spec caps the bus at 400 pF and the rise time at ~1 µs (Standard) / 0.3 µs (Fast), which sets the minimum pull-up; device drive strength sets the maximum.",
          "So: too-large pull-ups → sluggish edges and corrupted data at speed; too-small → devices can't pull LOW below V_IL. Long buses with many devices push C up, forcing smaller resistors or lower speed.",
        ],
      },
      {
        title: "Clock stretching & multi-controller arbitration",
        paragraphs: [
          "A target that needs time can hold SCL LOW (clock stretching); a compliant controller waits for SCL to float HIGH before continuing. With multiple controllers, arbitration is automatic: a controller that writes recessive (lets SDA float HIGH) but reads it LOW has lost to another controller and backs off — non-destructively, like CAN.",
        ],
      },
      {
        title: "Addressing details & bus recovery",
        paragraphs: [
          "Several 7-bit addresses are reserved (0x00 general call, 0x78–0x7B for 10-bit, etc.), leaving 0x08–0x77 for devices. A repeated START changes direction (write-then-read) without releasing the bus, which is how you set a register pointer then read it.",
          "If a target was reset mid-byte it can wedge SDA LOW. Recover by manually toggling SCL up to 9 times until the target releases SDA, then issue a STOP.",
        ],
      },
    ],
  },

  can: {
    params: [
      { label: "Bit rate", value: "≤ 1 Mbit/s (CAN), ≤ 8 Mbit/s (CAN FD)" },
      { label: "Levels", value: "Recessive ≈2.5 V; dominant H≈3.5 / L≈1.5 V" },
      { label: "Termination", value: "120 Ω across H–L at each end" },
      { label: "Identifier", value: "11-bit (standard) / 29-bit (extended)" },
      { label: "Sample point", value: "Typically 75–87.5 % of the bit" },
    ],
    sections: [
      {
        title: "Bit timing & the sample point",
        paragraphs: [
          "Each CAN bit is divided into time quanta grouped into segments: SYNC_SEG, PROP_SEG, then PHASE_SEG1 and PHASE_SEG2. The receiver samples at the boundary between PHASE_SEG1 and PHASE_SEG2 — the 'sample point', usually placed at 75–87.5 % of the bit so the signal has propagated across the whole bus.",
          "Nodes resynchronise on recessive→dominant edges by lengthening or shortening a phase segment, up to the Synchronisation Jump Width (SJW). Every node must compute the same bit rate and a compatible sample point from its own oscillator, or the bus fails to communicate.",
        ],
      },
      {
        title: "Error handling & fault confinement",
        paragraphs: [
          "CAN detects bit, stuff, CRC, form, and ACK errors. A node that errors increments its Transmit/Receive Error Counters; success decrements them. At 128 it goes error-passive (still works, but quieter on the bus), and at 256 transmit errors it goes bus-off and stops driving entirely until reset — this fault confinement stops one broken node from jamming the network.",
          "Bit stuffing (a complementary bit after 5 identical bits) keeps enough edges for resynchronisation; the receiver removes the stuff bits.",
        ],
      },
      {
        title: "Frame types, CAN FD & higher layers",
        paragraphs: [
          "Besides data frames there are remote (request), error, and overload frames. Extended frames use a 29-bit identifier. CAN FD keeps arbitration at the classic rate but switches to a higher bit rate for the data phase and allows up to 64 bytes per frame.",
          "Application meaning is layered on top by higher-layer protocols: CANopen (industrial), SAE J1939 (trucks/heavy vehicles), and OBD-II (automotive diagnostics) all define how IDs and payloads map to real signals.",
        ],
      },
    ],
  },
};
