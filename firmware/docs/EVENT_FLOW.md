# Event Flow

## Event Pipeline

```
Sensor poll (loop)
    → threshold crossed?
        → EventBus::publish(Event)
            → FreeRTOS queue (CRITICAL = no wait drop policy)
                → evt_dispatch task
                    → subscribed handlers (StateMachine)
                        → build packet → BLE notify
                        → (optional) state transition
```

## Critical Path: SOS Button

```mermaid
sequenceDiagram
    participant BTN as SOS Button
    participant SOS as SosTrigger
    participant BUS as EventBus
    participant SM as StateMachine
    participant BLE as GattServer
    participant PH as Mobile App

    BTN->>SOS: Held 3 seconds
    SOS->>BUS: SOS_TRIGGERED (CRITICAL)
    BUS->>SM: handleEvent
    SM->>SM: state = SOS_ACTIVE
    SM->>BLE: SOS_ALERT x3 notify
    BLE->>PH: Binary packet
    PH->>PH: POST /emergency/sos
```

## Tamper Wire

```
GPIO HIGH (secure) ──strap── GPIO LOW (cut)
         │
         ▼
TamperDetector::update()
         │ edge to OPEN
         ▼
TAMPER_OPEN event (CRITICAL)
         ▼
SOS_ALERT packet (triggerSource=1)
         ▼
Mobile → POST /emergency/tamper
```

## Fall Detection

```
AccelModule::update() → magnitude > 2.5g
    → debounce 800 ms
    → FALL_DETECTED (HIGH)
    → SOS_ALERT (triggerSource=2)
```

## Heart Rate Alert

```
BPM < 50 or BPM > 160 (valid reading)
    → HEART_RATE_ALERT
    → (future) dedicated HR_ALERT message type
```

## Battery

```
percent ≤ 10% → BATTERY_CRITICAL
percent ≤ 20% → BATTERY_LOW (telemetry flag only)
```

## Fail-Safe

Triggered when:

- **SOS_ACTIVE** and `!ble.isConnected()` → `FAILSAFE` state, SOS packet with `FAILSAFE` flag, 3× notify retry

Future fail-safes:

- Watchdog reset → publish `WATCHDOG_RESET` on boot
- Queue overflow → drop LOW, never drop CRITICAL

## Telemetry (Periodic)

Every **5 s** (`TELEMETRY_INTERVAL_MS`):

```
collect GPS + HR + accel + battery + tamper + sos
    → TelemetryPayload
    → TELEMETRY packet
    → BLE notify (Telemetry characteristic)
```

Mobile app batches and syncs to backend when online.

## Calibration Flow

```
BOOT → CALIBRATING
    → AccelModule::calibrate(200 samples)
    → zero-g offset stored
    → CALIBRATION_DONE
    → IDLE
```

Remote: BLE command `0x01` triggers recalibration without reboot.
