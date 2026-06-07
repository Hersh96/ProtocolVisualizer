import type { CodeSample } from "@/components/ui/CodeBlock";
import type { ProtocolId } from "@/types/protocol";

export interface LearnSection {
  title: string;
  paragraphs: string[];
}

export interface ProtocolLearn {
  /** Conceptual + electrical reference sections. */
  sections: LearnSection[];
  /** Gotchas that bite first-timers. */
  pitfalls: string[];
  /** Runnable, copy-pasteable examples across stacks. */
  code: CodeSample[];
}

/* ===================================================================== */

const gpio: ProtocolLearn = {
  sections: [
    {
      title: "Electrical model",
      paragraphs: [
        "A GPIO output is a pin connected to the MCU's internal driver. A push-pull output has two transistors: the high-side connects the pin to Vcc (sourcing current) and the low-side connects it to GND (sinking current). It actively drives both logic levels, which is what you want for most loads.",
        "An open-drain output only has the low-side transistor — it can pull the pin LOW or let it float HIGH-impedance. To read a HIGH you add an external pull-up resistor to Vcc. This is the basis of shared buses like I²C.",
        "Inputs are compared against thresholds: a voltage above V_IH reads as 1, below V_IL reads as 0. The band between them is undefined, so never leave an input floating — enable an internal pull-up/pull-down or add an external one.",
      ],
    },
    {
      title: "Driving an LED correctly",
      paragraphs: [
        "Each pin has an absolute maximum current (often ~20 mA on an MCU, with a lower per-port total). Always size a series resistor: R = (Vcc − V_f) / I_LED. For a 3.3 V rail, a red LED (V_f ≈ 2.0 V) at 5 mA needs (3.3 − 2.0) / 0.005 ≈ 260 Ω → use 270–330 Ω.",
        "For bigger loads (relays, motors, LED strips) the pin can't supply the current — drive a MOSFET or transistor and let it switch the load from its own supply.",
      ],
    },
    {
      title: "Reading buttons (debouncing)",
      paragraphs: [
        "Mechanical switches bounce for a few milliseconds, producing multiple transitions per press. Debounce in firmware by sampling, then requiring the level to be stable for ~10–20 ms before accepting it, or use an RC filter in hardware.",
      ],
    },
  ],
  pitfalls: [
    "Leaving an input floating — it picks up noise and reads randomly. Use INPUT_PULLUP or an external resistor.",
    "Omitting the LED series resistor — you can exceed the pin's current limit and damage it.",
    "Mixing 5 V and 3.3 V logic without level shifting — a 5 V signal into a 3.3 V input can latch up or destroy the pin.",
    "Assuming the whole port can source max current on every pin at once; check the per-port total in the datasheet.",
  ],
  code: [
    {
      label: "Arduino",
      language: "cpp",
      filename: "blink_button.ino",
      code: `// Toggle an LED whenever a debounced button is pressed.
const uint8_t LED = 13;
const uint8_t BTN = 2;

bool ledOn = false;
bool lastStable = HIGH;        // INPUT_PULLUP idles HIGH
uint32_t lastChange = 0;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);  // internal pull-up, button ties pin to GND
}

void loop() {
  bool reading = digitalRead(BTN);
  if (reading != lastStable && millis() - lastChange > 20) {
    lastChange = millis();
    lastStable = reading;
    if (reading == LOW) {       // pressed (active-low)
      ledOn = !ledOn;
      digitalWrite(LED, ledOn);
    }
  }
}`,
    },
    {
      label: "STM32 (registers)",
      language: "c",
      filename: "gpio_bare.c",
      code: `// Bare-metal: configure PA5 as push-pull output, toggle it.
#include "stm32f4xx.h"

void gpio_init(void) {
  RCC->AHB1ENR |= RCC_AHB1ENR_GPIOAEN;     // clock the GPIOA bank
  GPIOA->MODER &= ~(3u << (5 * 2));        // clear mode bits for PA5
  GPIOA->MODER |=  (1u << (5 * 2));        // 01 = general purpose output
  GPIOA->OTYPER &= ~(1u << 5);             // 0 = push-pull
}

void gpio_toggle(void) {
  GPIOA->ODR ^= (1u << 5);                 // flip the output data register
}`,
    },
    {
      label: "Linux (libgpiod)",
      language: "python",
      filename: "blink.py",
      code: `# Modern Linux GPIO via libgpiod (Raspberry Pi, BeagleBone, etc.)
import gpiod
from time import sleep

chip = gpiod.Chip("gpiochip0")
line = chip.get_line(17)                  # BCM GPIO17
line.request(consumer="blink", type=gpiod.LINE_REQ_DIR_OUT)

try:
    while True:
        line.set_value(1)
        sleep(0.5)
        line.set_value(0)
        sleep(0.5)
finally:
    line.release()`,
    },
  ],
};

/* ===================================================================== */

const dio: ProtocolLearn = {
  sections: [
    {
      title: "From GPIO to industrial DIO",
      paragraphs: [
        "Digital I/O modules on PLCs and DAQ cards generalise GPIO to banks of channels, usually running at industrial levels (commonly 24 V) rather than 3.3/5 V logic. Each channel is still just HIGH or LOW with no clock or framing.",
        "Sink (NPN) vs source (PNP) wiring matters: a sourcing output supplies +24 V to the load, a sinking output connects the load to 0 V. The field device and module must agree on the convention.",
      ],
    },
    {
      title: "Isolation",
      paragraphs: [
        "Industrial inputs/outputs are typically opto-isolated so a fault on the noisy 24 V field side can't reach the controller's logic. The optocoupler also breaks ground loops between separately-powered equipment.",
      ],
    },
  ],
  pitfalls: [
    "Confusing sink vs source wiring — the load simply won't switch, or sits half-on.",
    "Skipping isolation on long field cabling, letting surges into the controller.",
    "Reading a slow contact without debouncing/filtering, just like a GPIO button.",
    "Forgetting that 24 V field logic needs level translation before it touches 3.3 V logic.",
  ],
  code: [
    {
      label: "MicroPython",
      language: "python",
      filename: "dio.py",
      code: `# Read a digital input, mirror it to a digital output channel.
from machine import Pin

di = Pin(4, Pin.IN, Pin.PULL_UP)   # field input (through isolator)
do = Pin(5, Pin.OUT)               # field output (drives a relay coil)

while True:
    do.value(0 if di.value() else 1)  # active-low input -> active-high output`,
    },
    {
      label: "Linux (libgpiod CLI)",
      language: "bash",
      filename: "read_write.sh",
      code: `# Inspect and toggle digital lines from the shell.
gpiodetect                       # list gpiochips
gpioinfo gpiochip0               # list lines + current consumers

gpioget gpiochip0 4              # read one input line
gpioset gpiochip0 5=1            # drive an output HIGH
gpiomon gpiochip0 4              # watch for edges on an input`,
    },
  ],
};

/* ===================================================================== */

const uart: ProtocolLearn = {
  sections: [
    {
      title: "The frame",
      paragraphs: [
        "UART is asynchronous: there is no shared clock, so both ends must be pre-configured with the same baud rate, data-bit count, parity and stop-bit count (e.g. '115200 8N1').",
        "The line idles HIGH. A frame begins with a START bit (one bit-time LOW) — its falling edge is what the receiver synchronises to. Then come the data bits, LSB first, then an optional PARITY bit, then ≥1 STOP bit (HIGH).",
        "The receiver samples each bit in the middle of its bit-period (1.5 bit-times after the start edge, then every bit-time). Because there is no clock, the two sides' baud rates must match to within roughly ±2–3% across a frame or the sampling drifts into the wrong bit.",
      ],
    },
    {
      title: "Wiring & levels",
      paragraphs: [
        "TX of one device connects to RX of the other and vice-versa (crossover), and the two grounds must be common. MCU UARTs are TTL level (0/3.3 V or 0/5 V); RS-232 uses inverted ±3…15 V signalling, so a transceiver (e.g. MAX3232) is required to talk to a PC serial port.",
        "Hardware flow control (RTS/CTS) is optional and lets the receiver pause the sender when its buffer is full.",
      ],
    },
  ],
  pitfalls: [
    "Baud-rate mismatch — the classic cause of garbage characters. Both ends must agree exactly.",
    "Forgetting the TX↔RX crossover, or not sharing a common ground.",
    "Connecting MCU TTL pins straight to a PC RS-232 port (wrong levels and polarity) — you need a level converter.",
    "Reading faster than the line delivers and treating an empty buffer as data; always check 'bytes available'.",
  ],
  code: [
    {
      label: "Arduino",
      language: "cpp",
      filename: "uart_echo.ino",
      code: `// Echo every received byte back, 115200 8N1.
void setup() {
  Serial.begin(115200);          // 8 data bits, no parity, 1 stop by default
}

void loop() {
  if (Serial.available() > 0) {
    int b = Serial.read();
    Serial.write(b);             // echo it
  }
}`,
    },
    {
      label: "Linux (termios)",
      language: "c",
      filename: "uart.c",
      code: `// Open /dev/ttyUSB0 at 115200 8N1 and send a line.
#include <fcntl.h>
#include <termios.h>
#include <unistd.h>

int main(void) {
  int fd = open("/dev/ttyUSB0", O_RDWR | O_NOCTTY);
  struct termios t;
  tcgetattr(fd, &t);
  cfsetispeed(&t, B115200);
  cfsetospeed(&t, B115200);
  t.c_cflag |= (CLOCAL | CREAD);
  t.c_cflag &= ~PARENB;          // no parity  (the 'N')
  t.c_cflag &= ~CSTOPB;          // 1 stop bit (the '1')
  t.c_cflag &= ~CSIZE;
  t.c_cflag |= CS8;              // 8 data bits (the '8')
  tcsetattr(fd, TCSANOW, &t);

  write(fd, "hello\\r\\n", 7);
  close(fd);
  return 0;
}`,
    },
    {
      label: "Python (pyserial)",
      language: "python",
      filename: "uart.py",
      code: `import serial

# 'with' guarantees the port is closed even on error.
with serial.Serial("/dev/ttyUSB0", baudrate=115200,
                   bytesize=8, parity="N", stopbits=1,
                   timeout=1) as ser:
    ser.write(b"AT\\r\\n")
    line = ser.readline()        # reads until newline or timeout
    print("got:", line)`,
    },
  ],
};

/* ===================================================================== */

const spi: ProtocolLearn = {
  sections: [
    {
      title: "Four wires, full-duplex",
      paragraphs: [
        "SPI is synchronous and full-duplex. The controller generates SCK, so no agreed baud rate is needed — the clock travels with the data. On every clock edge one bit shifts out on MOSI and one bit shifts in on MISO simultaneously; conceptually the two devices are one big circular shift register.",
        "Each target gets its own active-LOW Chip Select. Pulling CS LOW selects that device and frames the transaction; raising it ends the transaction and tri-states the target's MISO.",
      ],
    },
    {
      title: "Clock modes (CPOL / CPHA)",
      paragraphs: [
        "Two bits define the mode. CPOL sets the clock's idle level (0 = idle LOW, 1 = idle HIGH). CPHA sets which edge samples data (0 = sample on the first/leading edge, 1 = sample on the second/trailing edge).",
        "Mode 0 (CPOL 0, CPHA 0) and Mode 3 (1,1) are by far the most common. The controller and target MUST use the same mode — the wrong mode shifts the data by half a clock and you read garbage.",
      ],
    },
  ],
  pitfalls: [
    "Mismatched SPI mode (CPOL/CPHA) between controller and target — the #1 SPI bug.",
    "Clocking faster than the target's rated SCK, especially with long wires or level shifters.",
    "Forgetting to toggle CS per transaction, or sharing one CS across devices.",
    "Leaving MISO floating when no target is selected (add a pull-up if the line must idle defined).",
  ],
  code: [
    {
      label: "Arduino",
      language: "cpp",
      filename: "spi_xfer.ino",
      code: `#include <SPI.h>
const uint8_t CS = 10;

void setup() {
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);                 // deselect
  SPI.begin();
}

uint8_t readRegister(uint8_t reg) {
  SPI.beginTransaction(SPISettings(8000000, MSBFIRST, SPI_MODE0));
  digitalWrite(CS, LOW);                  // select target
  SPI.transfer(reg | 0x80);               // 0x80 = read bit for many sensors
  uint8_t value = SPI.transfer(0x00);     // clock in the reply on MISO
  digitalWrite(CS, HIGH);                 // end transaction
  SPI.endTransaction();
  return value;
}

void loop() {}`,
    },
    {
      label: "Linux (spidev)",
      language: "c",
      filename: "spidev.c",
      code: `// Full-duplex transfer over /dev/spidev0.0 using an ioctl.
#include <fcntl.h>
#include <stdint.h>
#include <sys/ioctl.h>
#include <linux/spi/spidev.h>

int main(void) {
  int fd = open("/dev/spidev0.0", O_RDWR);
  uint8_t mode = SPI_MODE_0;
  uint32_t speed = 8000000;               // 8 MHz
  ioctl(fd, SPI_IOC_WR_MODE, &mode);
  ioctl(fd, SPI_IOC_WR_MAX_SPEED_HZ, &speed);

  uint8_t tx[2] = { 0x8F, 0x00 };         // read reg 0x0F
  uint8_t rx[2] = { 0 };
  struct spi_ioc_transfer tr = {
    .tx_buf = (unsigned long)tx,
    .rx_buf = (unsigned long)rx,
    .len = 2,
    .speed_hz = speed,
    .bits_per_word = 8,
  };
  ioctl(fd, SPI_IOC_MESSAGE(1), &tr);     // rx[1] now holds the register value
  return 0;
}`,
    },
    {
      label: "MicroPython",
      language: "python",
      filename: "spi.py",
      code: `from machine import SPI, Pin

cs = Pin(15, Pin.OUT, value=1)
spi = SPI(1, baudrate=8_000_000, polarity=0, phase=0,  # = SPI mode 0
          sck=Pin(14), mosi=Pin(13), miso=Pin(12))

def read_reg(reg):
    cs(0)
    spi.write(bytes([reg | 0x80]))
    val = spi.read(1)
    cs(1)
    return val[0]`,
    },
  ],
};

/* ===================================================================== */

const i2c: ProtocolLearn = {
  sections: [
    {
      title: "Two open-drain wires",
      paragraphs: [
        "I²C shares just two lines — SDA (data) and SCL (clock) — across many devices. Both are open-drain: a device can only pull a line LOW; external pull-up resistors return it HIGH. This 'wired-AND' means if any device pulls LOW, the line is LOW.",
        "Pull-up sizing trades speed against power: ~4.7 kΩ is typical for 100 kHz, ~2.2 kΩ for 400 kHz. Too large and the rising edge is sluggish (the line is an RC circuit); too small and devices can't pull it low enough.",
      ],
    },
    {
      title: "Addressing & the transaction",
      paragraphs: [
        "Every transaction starts with a START condition: SDA falls while SCL is HIGH (normally SDA only changes while SCL is LOW, so this is a deliberate violation that flags 'start'). The controller then sends a 7-bit address and a R/W bit.",
        "The addressed target replies by pulling SDA LOW for one clock — the ACK. Each subsequent byte is also ACKed. A STOP condition (SDA rises while SCL is HIGH) releases the bus. A repeated START lets the controller change direction without giving up the bus.",
        "Targets may hold SCL LOW to ask for time — 'clock stretching' — and the controller must wait.",
      ],
    },
  ],
  pitfalls: [
    "No pull-up resistors (or relying on weak internal ones at 400 kHz) — SDA/SCL never reach a clean HIGH.",
    "Two devices sharing the same 7-bit address — a hard conflict; check for address-select pins.",
    "Confusing 7-bit and 8-bit address notation: 0x3A (7-bit) is written as 0x74/0x75 (8-bit incl. R/W).",
    "A target stuck holding SDA LOW wedges the bus; recover by clocking SCL manually until it releases.",
  ],
  code: [
    {
      label: "Arduino (scan + read)",
      language: "cpp",
      filename: "i2c.ino",
      code: `#include <Wire.h>

void setup() {
  Wire.begin();
  Serial.begin(115200);

  // Bus scan: ping every 7-bit address and report ACKs.
  for (uint8_t addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {     // 0 = device ACKed
      Serial.print("Found 0x");
      Serial.println(addr, HEX);
    }
  }
}

uint8_t readRegister(uint8_t addr, uint8_t reg) {
  Wire.beginTransmission(addr);
  Wire.write(reg);
  Wire.endTransmission(false);             // repeated START, keep the bus
  Wire.requestFrom(addr, (uint8_t)1);
  return Wire.read();
}

void loop() {}`,
    },
    {
      label: "Linux (i2c-dev)",
      language: "c",
      filename: "i2c.c",
      code: `// Read one register from a device at 7-bit address 0x3A.
#include <fcntl.h>
#include <stdint.h>
#include <unistd.h>
#include <sys/ioctl.h>
#include <linux/i2c-dev.h>

int main(void) {
  int fd = open("/dev/i2c-1", O_RDWR);
  ioctl(fd, I2C_SLAVE, 0x3A);              // select the target address

  uint8_t reg = 0x0F;
  write(fd, &reg, 1);                      // point to the register
  uint8_t value = 0;
  read(fd, &value, 1);                     // read it back
  close(fd);
  return value;
}`,
    },
    {
      label: "MicroPython",
      language: "python",
      filename: "i2c.py",
      code: `from machine import I2C, Pin

i2c = I2C(0, scl=Pin(9), sda=Pin(8), freq=400_000)

print([hex(a) for a in i2c.scan()])        # list devices that ACK

# Read 1 byte from register 0x0F of device 0x3A
data = i2c.readfrom_mem(0x3A, 0x0F, 1)
print(data[0])`,
    },
  ],
};

/* ===================================================================== */

const can: ProtocolLearn = {
  sections: [
    {
      title: "Differential & robust",
      paragraphs: [
        "CAN is a multi-master, differential bus built for noisy environments (it originated in cars). Two wires, CAN_H and CAN_L, carry the same signal in opposite directions; a receiver looks at the difference, so electromagnetic noise that hits both wires equally cancels out.",
        "A 'dominant' bit (logical 0) drives the pair apart (CAN_H high, CAN_L low); a 'recessive' bit (logical 1) lets them relax to the same ~2.5 V. Crucially, dominant overrides recessive on the shared bus — if any node sends a 0, the bus is 0. The line needs a 120 Ω termination resistor at each physical end.",
      ],
    },
    {
      title: "Arbitration (why it never collides)",
      paragraphs: [
        "All nodes may start transmitting at a frame boundary. As each sends its identifier MSB-first, it also reads the bus back bit-by-bit. If a node sends recessive (1) but reads dominant (0), it knows a higher-priority message is present, immediately stops, and retries later — without corrupting the winning frame.",
        "Because dominant wins, the numerically lowest identifier has the highest priority. This non-destructive bit-wise arbitration is what makes CAN deterministic under load.",
      ],
    },
    {
      title: "Frame format & timing",
      paragraphs: [
        "A standard data frame is: SOF → 11-bit identifier → RTR → control (incl. 4-bit DLC) → 0–8 data bytes → 15-bit CRC → ACK slot → EOF. Every node must use the same bit rate (e.g. 500 kbit/s) and compatible bit-timing (sample point), set by programming the time quanta in the controller.",
      ],
    },
  ],
  pitfalls: [
    "Missing or wrong termination — without 120 Ω at both ends you get reflections and bus errors.",
    "Bit-rate or sample-point mismatch between nodes — no communication at all.",
    "No common ground reference between transceivers on separate supplies.",
    "Ignoring error states: a node that keeps erroring transitions to 'bus-off' and goes silent until reset.",
  ],
  code: [
    {
      label: "Arduino (MCP2515)",
      language: "cpp",
      filename: "can_mcp2515.ino",
      code: `#include <SPI.h>
#include <mcp_can.h>          // coryjfowler/MCP_CAN_lib

MCP_CAN CAN(10);              // CS on pin 10

void setup() {
  Serial.begin(115200);
  // 500 kbit/s, 8 MHz crystal on the module
  while (CAN.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ) != CAN_OK) delay(100);
  CAN.setMode(MCP_NORMAL);
}

void loop() {
  uint8_t data[2] = { 0xDE, 0xAD };
  CAN.sendMsgBuf(0x123, 0 /*standard ID*/, 2, data);   // ID 0x123, 2 bytes
  delay(1000);
}`,
    },
    {
      label: "Linux (SocketCAN)",
      language: "c",
      filename: "can_send.c",
      code: `// Send one standard frame on can0. (Bring the link up first:
//   sudo ip link set can0 type can bitrate 500000 && sudo ip link set up can0)
#include <string.h>
#include <net/if.h>
#include <sys/ioctl.h>
#include <sys/socket.h>
#include <linux/can.h>
#include <linux/can/raw.h>

int main(void) {
  int s = socket(PF_CAN, SOCK_RAW, CAN_RAW);
  struct ifreq ifr;
  strcpy(ifr.ifr_name, "can0");
  ioctl(s, SIOCGIFINDEX, &ifr);

  struct sockaddr_can addr = { .can_family = AF_CAN,
                               .can_ifindex = ifr.ifr_ifindex };
  bind(s, (struct sockaddr *)&addr, sizeof(addr));

  struct can_frame frame = { .can_id = 0x123, .can_dlc = 2 };
  frame.data[0] = 0xDE;
  frame.data[1] = 0xAD;
  write(s, &frame, sizeof(frame));
  return 0;
}`,
    },
    {
      label: "Python (python-can)",
      language: "python",
      filename: "can.py",
      code: `import can

# SocketCAN backend; 'with' closes the bus cleanly.
with can.Bus(channel="can0", interface="socketcan") as bus:
    msg = can.Message(arbitration_id=0x123,
                      data=[0xDE, 0xAD],
                      is_extended_id=False)
    bus.send(msg)

    rx = bus.recv(timeout=1.0)        # blocking read with timeout
    print(rx)`,
    },
  ],
};

export const LEARN: Record<ProtocolId, ProtocolLearn> = {
  gpio,
  dio,
  uart,
  spi,
  i2c,
  can,
};
