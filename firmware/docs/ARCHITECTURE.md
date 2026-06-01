# Firmware Architecture — ESP32 Women Safety Wearable

## Overview

Layered, event-driven firmware for ESP32. The device does **not** connect to the cloud directly. It streams binary packets over **BLE** to the React Native mobile app, which calls the Node.js backend (SQLite in local dev).

```
┌─────────────────────────────────────────────────────────────────┐
│                        ESP32 Firmware                            │
├──────────────┬──────────────┬──────────────┬────────────────────┤
│   Sensors    │    Safety    │    Power     │   BLE GATT Server  │
│ GPS HR Accel │ SOS  Tamper  │   Battery    │ Notify / Command   │
└──────┬───────┴──────┬───────┴──────┬───────┴─────────┬──────────┘
       │              │              │                   │
       └──────────────┴──────────────┴───────────────────┘
                              │
                     ┌────────▼────────┐
                     │   Event Bus      │  FreeRTOS queue + dispatch task
                     │  (prioritized)   │
                     └────────┬────────┘
                              │
                     ┌────────▼────────┐
                     │  State Machine   │  IDLE / TRACKING / SOS / FAILSAFE
                     └────────┬────────┘
                              │
                     ┌────────▼────────┐
                     │ Protocol Layer   │  CRC16 framed packets
                     └──────────────────┘
└─────────────────────────────────────────────────────────────────┘
                              │ BLE
                     ┌────────▼────────┐
                     │  Mobile App      │  Expo — parses packets, REST API
                     └────────┬────────┘
                              │ HTTPS
                     ┌────────▼────────┐
                     │  Backend API     │  Express + Prisma + SQLite (dev)
                     └──────────────────┘
```

## Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Modular** | One module per sensor/domain; headers in `include/`, sources in `src/` |
| **Event-driven** | Sensors publish `Event` structs; state machine subscribes |
| **Fail-safe** | SOS/tamper retry BLE notify 3×; failsafe alert if BLE down during SOS |
| **Low power** | WiFi off, classic BT off, NimBLE only; light sleep hooks in IDLE |
| **Testable** | `USE_MOCK_SENSORS=1` builds without wiring hardware |

## Module Breakdown

| Module | Path | Responsibility |
|--------|------|----------------|
| **App** | `app/state_machine` | Global states, telemetry cadence, alert orchestration |
| **Events** | `events/event_bus` | Thread-safe queue, priority, async dispatch |
| **Protocol** | `protocol/packet` | Frame encode/decode, CRC16 |
| **BLE** | `ble/gatt_server` | NimBLE GATT service, advertising, notify |
| **GPS** | `sensors/gps_module` | NEO-6M UART or mock track |
| **Accelerometer** | `sensors/accel_module` | ADXL345 I2C, calibration, fall/motion |
| **Heart rate** | `sensors/heart_rate_module` | MAX30102 placeholder / mock BPM |
| **SOS** | `safety/sos_trigger` | 3 s hold button debounce |
| **Tamper** | `safety/tamper_detector` | Strap continuity GPIO |
| **Battery** | `power/battery_monitor` | ADC voltage → % |

## Device States

```
BOOT → CALIBRATING → IDLE ⇄ TRACKING
                         ↓
                    SOS_ACTIVE → (release) → TRACKING
                         ↓
                    TAMPER_ALERT
                         ↓
                    FAILSAFE (BLE loss during SOS)
                         ↓
                    LOW_POWER (future: deep sleep between fixes)
```

## Task / Core Layout

| Task | Core | Stack | Role |
|------|------|-------|------|
| `loop()` | 1 | default | Sensor poll, state machine tick |
| `evt_dispatch` | 1 | 4 KB | Drain event queue, run handlers |
| NimBLE host | 0 | (stack) | BLE connection & notify |

## Integration with Platform

| Firmware field | Mobile / Backend |
|----------------|------------------|
| `deviceId` (32-bit from MAC) | Enter as `deviceId` in **Device Pairing** screen |
| `SOS_ALERT` packet | App calls `POST /emergency/sos` |
| `TAMPER` (triggerSource=1) | App calls `POST /emergency/tamper` |
| Telemetry `batteryPct` | App calls `POST /devices/:id/heartbeat` |
| GPS lat/lon (E7) | App `POST /locations` + SOS body |

## Configuration

- **Pins**: `include/config/pins.h`
- **Thresholds**: `include/config/thresholds.h`
- **Build**: `platformio.ini` — `USE_MOCK_SENSORS`, `USE_HARDWARE_GPS`
