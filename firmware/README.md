# SafeWatch ESP32 Firmware

Production-oriented firmware architecture for the women safety wearable. Communicates with the **React Native mobile app** over BLE; the app syncs to the **Node.js backend** (SQLite in local development).

> **Note:** Firmware uses **PlatformIO**, not npm. The backend, mobile app, and dashboard use npm — see full-stack setup below.

---

## Features

| # | Feature | Module |
|---|---------|--------|
| 1 | GPS tracking | `sensors/gps_module` |
| 2 | Heart-rate monitoring | `sensors/heart_rate_module` |
| 3 | Accelerometer movement / fall | `sensors/accel_module` |
| 4 | Bluetooth LE | `ble/gatt_server` (NimBLE) |
| 5 | Tamper wire detection | `safety/tamper_detector` |
| 6 | SOS trigger (3 s hold) | `safety/sos_trigger` |
| 7 | Battery monitoring | `power/battery_monitor` |
| 8 | Low-power optimization | WiFi/BT classic off, NimBLE, sleep hooks |

---

## Documentation

| Document | Content |
|----------|---------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, modules, states, core layout |
| [docs/EVENT_FLOW.md](docs/EVENT_FLOW.md) | SOS, tamper, fall, telemetry flows |
| [docs/BLE_PROTOCOL.md](docs/BLE_PROTOCOL.md) | GATT UUIDs, commands, mobile integration |
| [docs/PACKET_FORMAT.md](docs/PACKET_FORMAT.md) | Binary frame & payload specs |

---

## Hardware (Reference BOM)

| Component | Interface | Default pins |
|-----------|-----------|--------------|
| ESP32 DevKit | — | — |
| NEO-6M GPS | UART2 | RX=16, TX=17 |
| ADXL345 | I2C | SDA=21, SCL=22 |
| MAX30102 (optional) | I2C | same bus |
| SOS button | GPIO | 0 (BOOT), active LOW |
| Tamper strap | GPIO | 34, pull-up |
| Battery divider | ADC | 35 |

Edit `include/config/pins.h` for your PCB.

---

## Prerequisites

1. [PlatformIO](https://platformio.org/) (VS Code extension or CLI)
2. USB cable — ESP32 DevKit
3. **No AWS / cloud** required on device

---

## Build & Flash (Mock Mode — No Sensors)

Default build uses **mock sensors** so you can run on a bare ESP32:

```bash
cd firmware
pio run
pio run -t upload
pio device monitor
```

On boot you will see:

```
=== SafeWatch ESP32 Firmware ===
Mode: MOCK sensors (no hardware required)
Device ID: A1B2C3D4 (use in mobile app pairing)
[BLE] Advertising as SafeWatch-C3D4
```

Use that **Device ID** in the mobile app **Device Pairing** screen.

### Hardware build

```bash
pio run -e esp32dev_hw -t upload
```

Requires GPS on UART2 and ADXL345 on I2C.

---

## Full Stack Local Development

### 1. Backend (SQLite)

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

API: http://localhost:3000/api/v1

### 2. Mobile app

```bash
cd mobile
npm install --legacy-peer-deps
# Set EXPO_PUBLIC_API_URL in .env (see mobile/README.md)
npx expo start
```

Pair device with firmware `Device ID`, then trigger SOS from app or firmware button.

### 3. Admin dashboard

```bash
cd dashboard
npm install --legacy-peer-deps
npm run dev
```

http://localhost:3001 — login `admin@safety.local` / `Admin@123`

Ensure `backend/.env` includes:

```
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://localhost:5173
```

---

## Project Structure

```
firmware/
├── platformio.ini
├── docs/
├── include/
│   ├── app/           state_machine.h
│   ├── ble/           gatt_server.h
│   ├── config/        pins.h, thresholds.h
│   ├── events/        event_bus.h, event_types.h
│   ├── protocol/      packet.h
│   ├── sensors/       gps, accel, heart_rate
│   ├── safety/        sos, tamper
│   └── power/         battery_monitor.h
└── src/               matching .cpp implementations
```

---

## Sensor Calibration

- **Accelerometer**: automatic 200-sample offset at boot; BLE command `0x01` to recalibrate
- **Heart rate**: per-sensor factory calibration (implement when MAX30102 wired)
- **GPS**: no calibration; wait for fix (up to 120 s outdoors)

---

## Fail-Safe Behavior

| Condition | Action |
|-----------|--------|
| SOS + BLE disconnected | `FAILSAFE` flag, 3× alert notify |
| Tamper open | Immediate alert packet |
| Critical battery | Event + telemetry flag |
| SOS button | 3 s hold, 10 s cooldown between triggers |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Upload fails | Hold BOOT, press EN; check COM port: `pio device list` |
| No BLE in scan | Confirm NimBLE init log; disable classic BT (`btStop` in main) |
| Mobile can't pair API | Use 8-char hex Device ID from serial monitor |
| Build error ADXL345 | Use mock env or wire I2C sensor |

---

## License

Part of the Women Safety Wearable platform monorepo.
