# SafeBreath V3 (Firmware F3.0)

Edge-first multi-gas hazard detection, offline local acoustic alerting, 1-bit MicroSD evidence logging, and real-time Supabase cloud observability.

## F3.0 Hardware Architecture & Source Pinout

- **Node 1 — Arduino Nano (Sensor Node)**: Samples MQ-135 (`A0`) and MQ-6 (`A1`) with **16-sample ADC averaging**, and reads **DHT22** (`D2`, upgraded from DHT11). Crossed UART (`115200 baud`): `D1 (TX)` → `1kΩ/2kΩ` divider → ESP32 `GPIO 3 (RX)`, `D0 (RX)` ← ESP32 `GPIO 1 (TX)`, powered via `5V` and common `GND`.
- **Node 2 — ESP32 DevKit (Main Controller)**:
  - **ST7789 1.3" TFT (240×240, GMT130-v1.0)**: `SCK GPIO 18`, `MOSI GPIO 19`, `DC GPIO 14`, `RST GPIO 21`, `CS Not Connected (-1)`, `BLK 3.3V`.
  - **5× TTP223 Capacitive Buttons** (active-HIGH w/ internal pulldowns): `UP GPIO 25`, `DOWN GPIO 26`, `LEFT GPIO 27`, `RIGHT GPIO 32`, `SELECT GPIO 33`.
  - **Buzzer**: `GPIO 13`.
  - **Crossed UARTs**: `UART0 (115200)` Nano `GPIO 1 TX / GPIO 3 RX` *(shares USB programming/debug UART)*; `UART1 (115200)` ESP32-CAM `GPIO 22 TX / GPIO 23 RX`; `UART2 (9600)` ZE07-CO `GPIO 16 RX / GPIO 17 TX`.
- **Node 3 — ESP32-CAM (Gateway)**: Connects via crossed UART (`GPIO 1 TX` → Main ESP32 `GPIO 23 RX`, `GPIO 3 RX` ← Main ESP32 `GPIO 22 TX`), initializes MicroSD in **1-bit SD_MMC mode** (`CLK GPIO 14`, `CMD GPIO 15`, `DATA0 GPIO 2`), and manages cloud/event handling without initializing `esp_camera`. All three boards share a common ground.

## Safety Classification & Fail-Safe Design

- **Positive Verification**: A telemetry row only classifies as `NORMAL` when all mandatory sensor readings are finite, `co_valid`, `voc_valid`, `lpg_valid`, `dht_valid`, `nano_online`, and `ze07_online` are explicitly `true`, and both device and cloud timestamps are valid and within freshness bounds (`<= 15 s` device age, `<= 60 s` cloud age). Missing metadata evaluates as `UNKNOWN`; explicit invalid flags evaluate as `SENSOR FAULT`.
- **Stale Danger Preservation**: If the last recorded telemetry was `DANGER` and the heartbeat goes stale, status latches `LAST KNOWN: DANGER — DATA STALE` and never auto-resets to safe.

## Local Development

```bash
npm install
npm test      # Runs unit tests for safety classification, hysteresis, and CRC-16-CCITT
npm run lint  # TypeScript check
npm run dev   # Starts Vite dev server on port 3000
npm run build # Production build
```

Configure optional custom Supabase credentials in `.env` (see `.env.example`).
