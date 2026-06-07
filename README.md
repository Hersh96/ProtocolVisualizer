# ProtocolVisualizer

An interactive, animated explainer for common hardware communication protocols —
**GPIO, Digital I/O, UART, SPI, I²C and CAN**. Built as a polished single-page
app to live alongside a developer portfolio.

> Dark-mode-first, neon-accented, 60fps. Hover any pin to learn its physical
> function; scrub the timeline to step through a transmission bit-by-bit.

## Tech stack

| Concern    | Choice                                   |
| ---------- | ---------------------------------------- |
| Framework  | React 18 + Vite (TypeScript, strict)     |
| Styling    | Tailwind CSS (CSS-variable theming)      |
| Animation  | Framer Motion                            |
| Icons      | lucide-react                             |

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # typecheck + production build to /dist
npm run preview  # serve the production build locally
```

Requires Node 18+.

## What's implemented

- **Protocol navigation** — sidebar (desktop) + scrollable tabs (mobile) with a
  sliding neon indicator. Each protocol re-themes the entire UI via a single
  `data-protocol` attribute on `<html>` (see `src/index.css`).
- **Quick Specs card** — wire count, max speed, sync vs async, duplex — for all
  six protocols.
- **GPIO / DIO — fully interactive (deep engine):**
  - _Live toggle_ mode: a physical switch drives the pin HIGH/LOW and the
    virtual LED responds instantly (neon-green glow vs dim grey).
  - _Bitstream_ mode: a byte (`0xB2`) is clocked out; an oscilloscope waveform
    plus a timeline scrubber step through each bit, with the active bit and the
    wire's flowing-current effect synchronised.
- **Pin tooltips** — hover/focus any pin (e.g. MISO → "Master In / Slave Out")
  for its exact physical function. Keyboard-accessible.
- **Timeline scrubber** — transport controls + speed (0.75× / 1.5× / 3×) and a
  draggable slider that seeks the shared signal engine.
- **UART / SPI / I²C / CAN — fully interactive (frame-driven engine):** each
  renders three synchronised views — an animated block diagram, a datasheet-style
  multi-trace waveform (every physical line on its own row with region
  annotations), and a scrubbable timeline with a live phase readout/explanation.
  - _UART_: 8N1/8E1 toggle; START / data (LSB-first) / parity / STOP isolation.
  - _SPI_: Mode-0 full-duplex byte exchange (MOSI 0xA5 / MISO 0x3C) with SCK + CS.
  - _I²C_: START → 7-bit address → R/W → ACK → STOP on the open-drain SDA/SCL pair.
  - _CAN_: CAN_H/CAN_L differential trace + a bus-arbitration toggle showing the
    lower ID win bit-by-bit.
- **"Implement" tab (every protocol)** — a technical reference (electrical model,
  framing/timing, configuration, common pitfalls) plus tabbed, copyable code
  examples across stacks (Arduino, bare-metal registers, Linux userspace,
  MicroPython / pyserial / python-can). Enough to write a working driver.

## Architecture

```
src/
├─ types/
│  ├─ protocol.ts             # protocol/pin/spec domain types
│  └─ frame.ts                # signal-trace + framing model
├─ data/
│  ├─ protocols.ts            # specs, pins, summaries
│  ├─ frames.ts               # authored timing data (UART/SPI/I2C/CAN)
│  └─ learn.ts                # technical reference + code examples
├─ hooks/
│  ├─ useSignalEngine.ts      # rAF clock/timeline state machine (play/seek/speed)
│  ├─ useAccentTheme.ts       # writes data-protocol → flips CSS accent vars
│  └─ useMediaQuery.ts
├─ lib/
│  ├─ animations.ts           # Framer Motion variants & transitions
│  └─ cn.ts                   # classnames helper
├─ components/
│  ├─ layout/                 # Sidebar, MobileTabs, Header
│  ├─ ui/                     # QuickSpecsCard, InfoPanel, Tooltip, TimelineScrubber, CodeBlock
│  ├─ canvas/                 # CanvasFrame, DeviceBlock, PinLabel, DigitalWaveform, MultiWaveform
│  └─ protocols/
│     ├─ ProtocolView.tsx     # Visualize/Implement tabs + right rail
│     ├─ ProtocolEngineView.tsx  # generic frame-driven engine (UART/SPI/I2C/CAN)
│     ├─ LearnContent.tsx     # technical reference + code examples renderer
│     └─ gpio/                # ToggleSwitch, VirtualLed, GpioView (deep)
└─ App.tsx
```

### The signal engine

`useSignalEngine` is the reusable heart of every animation. A single
`requestAnimationFrame` loop advances a continuous `position` (for smooth packet
motion) and exposes a floored `index` (for snapping the active-bit highlight).
It supports `play / pause / toggle / reset / seek / setSpeed` and is driven by
both autoplay and the timeline scrubber. Designing it protocol-agnostic means
SPI/I²C/UART/CAN plug straight into the same transport.

## Performance notes

- Animations are restricted to `transform` / `opacity` (GPU-composited) on the
  hot path; no layout-thrashing properties per frame.
- One rAF loop drives playback rather than many timers.
- `prefers-reduced-motion` is respected globally.

## Adding a protocol / configuration

The serial/clocked protocols are data-driven. To add a frame, append an authored
trace set to `src/data/frames.ts` (sample arrays + labelled `regions`) and, if
needed, a control toggle in `ProtocolEngineView`. The animated diagram, the
multi-trace waveform and the timeline all read from the same frame, so they can
never disagree. Reference content + code lives in `src/data/learn.ts`.
