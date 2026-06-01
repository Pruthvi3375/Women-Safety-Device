# Data Packet Structure

All multi-byte fields are **little-endian**. Maximum frame size: **128 bytes**.

## Frame Layout

```
┌────────┬────────┬─────────┬──────────┬──────────┬──────────┬─────────────┬─────────┐
│ SYNC0  │ SYNC1  │ VERSION │ MSG_TYPE │ LENGTH   │ DEVICE_ID│ SEQ         │ PAYLOAD │
│ 0x53   │ 0x46   │ 0x01    │ uint8    │ uint16   │ uint32   │ uint32      │ N bytes │
├────────┴────────┴─────────┴──────────┴──────────┴──────────┴─────────────┴─────────┤
│                                    CRC16 (Modbus, LE)                              │
└────────────────────────────────────────────────────────────────────────────────────┘
```

### Header (14 bytes)

| Offset | Field | Size | Description |
|--------|-------|------|-------------|
| 0 | sync0 | 1 | `0x53` ('S') |
| 1 | sync1 | 1 | `0x46` ('F') |
| 2 | version | 1 | `0x01` |
| 3 | msgType | 1 | See MessageType enum |
| 4 | length | 2 | Payload length |
| 6 | deviceId | 4 | Stable ID from ESP MAC |
| 10 | seq | 4 | Monotonic sequence per message type |

### Message Types

| Value | Name | Payload struct |
|-------|------|----------------|
| `0x01` | TELEMETRY | `TelemetryPayload` (28 bytes) |
| `0x02` | SOS_ALERT | `SosPayload` (14 bytes) |
| `0x03` | TAMPER_ALERT | Same as SOS (`triggerSource=1`) |
| `0x04` | HEART_RATE_ALERT | TBD |
| `0x05` | MOTION_ALERT | TBD |
| `0x06` | BATTERY_STATUS | `uint8_t` percent + flags |
| `0x07` | DEVICE_INFO | `DeviceInfoPayload` |
| `0x10` | ACK | `uint8_t` opcode echoed |
| `0x11` | NACK | `uint8_t` error code |

## TelemetryPayload (28 bytes)

| Offset | Field | Type | Description |
|--------|-------|------|-------------|
| 0 | latitudeE7 | int32 | degrees × 1e7 |
| 4 | longitudeE7 | int32 | degrees × 1e7 |
| 8 | altitudeDm | int16 | meters × 10 |
| 10 | gpsSats | uint8 | Satellite count |
| 11 | heartRateBpm | uint8 | 0 = invalid |
| 12 | batteryPct | uint8 | 0–100 |
| 13 | flags | uint8 | bit0 FAILSAFE, bit2 GPS_VALID, bit3 BLE_CONNECTED |
| 14 | accelXmg | int16 | milli-g |
| 16 | accelYmg | int16 | milli-g |
| 18 | accelZmg | int16 | milli-g |
| 20 | tamperState | uint8 | 0 secure, 1 open |
| 21 | sosState | uint8 | 0 idle, 1 active |
| 22 | uptimeSec | uint32 | seconds since boot |

## SosPayload (14 bytes)

| Offset | Field | Type | Description |
|--------|-------|------|-------------|
| 0 | triggerSource | uint8 | 0=button 1=tamper 2=fall 3=hr 4=failsafe |
| 1 | flags | uint8 | AlertFlags bitmask |
| 2 | latitudeE7 | int32 | optional GPS |
| 6 | longitudeE7 | int32 | optional GPS |
| 10 | holdDurationMs | uint32 | button hold time |

## CRC16

- Algorithm: Modbus CRC16 (polynomial 0xA001, init 0xFFFF)
- Computed over header + payload (excluding CRC bytes)
- Stored little-endian at frame end

## Example: Parse in TypeScript (Mobile)

```typescript
const SYNC = [0x53, 0x46];
function parseFrame(buf: DataView) {
  if (buf.getUint8(0) !== 0x53 || buf.getUint8(1) !== 0x46) return null;
  const msgType = buf.getUint8(3);
  const len = buf.getUint16(4, true);
  const deviceId = buf.getUint32(6, true).toString(16).toUpperCase().padStart(8, '0');
  const payloadOff = 14;
  if (msgType === 0x01) {
    return {
      deviceId,
      lat: buf.getInt32(payloadOff, true) / 1e7,
      lon: buf.getInt32(payloadOff + 4, true) / 1e7,
      battery: buf.getUint8(payloadOff + 12),
      hr: buf.getUint8(payloadOff + 11),
    };
  }
  // ...
}
```

## C++ API

```cpp
protocol::TelemetryPayload tp{};
protocol::buildTelemetry(buf, sizeof(buf), tp, deviceId, seq);
g_ble.notifyTelemetry(buf, n);
```

See `include/protocol/packet.h` and `src/protocol/packet.cpp`.
