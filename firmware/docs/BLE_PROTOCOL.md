# BLE Protocol Design

## Stack

- **Stack**: NimBLE (Bluetooth 5 LE)
- **Role**: Peripheral (GATT server)
- **Name**: `SafeWatch-XXXX` (XXXX = lower 16 bits of device ID)
- **No pairing PIN in dev** — LE Secure Connections optional for production

## GATT Service

**Service UUID**: `6e400001-b5a3-f393-e0a9-e50e24dcca9e` (Nordic UART–compatible layout for easy mobile integration)

| Characteristic | UUID suffix | Properties | Purpose |
|----------------|-------------|------------|---------|
| Telemetry | `...0002-...` | NOTIFY | Periodic sensor bundle (5 s) |
| Alert | `...0003-...` | NOTIFY | SOS / tamper / fall (immediate) |
| Command | `...0004-...` | WRITE | Phone → device commands |
| Device Info | `...0005-...` | READ | Firmware version string (future) |

## Advertising

- Service UUID in advertisement
- Scan response includes device name
- Connectable, undirected

## Mobile App Integration (Recommended)

1. Scan for `SafeWatch-*`
2. Connect GATT
3. Subscribe to **Telemetry** and **Alert** CCC descriptors
4. On notify: parse binary frame (see `PACKET_FORMAT.md`)
5. Map `deviceId` to paired device in app store
6. Forward to REST API

### Pairing with Backend

The 32-bit `deviceId` in every packet matches serial log at boot:

```
Device ID: A1B2C3D4 (use in mobile app pairing)
```

Mobile **Device Pairing** screen:

```json
POST /api/v1/devices/pair
{
  "deviceId": "A1B2C3D4",
  "name": "My Bracelet",
  "model": "SafeWatch-v1",
  "firmwareVer": "1.0.0"
}
```

Use hex string of `deviceId` (8 chars, uppercase).

## Command Channel (Phone → Device)

First byte = opcode, remainder = payload.

| Opcode | Name | Payload | Action |
|--------|------|---------|--------|
| `0x01` | CALIBRATE_ACCEL | — | Run accelerometer calibration |
| `0x02` | SYNC_TIME | `uint32_t` unix | Set RTC (future) |
| `0x03` | SET_INTERVAL | `uint16_t` ms | Telemetry interval (clamped) |
| `0x04` | CLEAR_SOS | — | Clear SOS latch |
| `0x05` | PING | — | ACK response on Telemetry |

## Connection Policy

| State | BLE behavior |
|-------|----------------|
| IDLE | Advertise always |
| SOS_ACTIVE | High-duty notify, no sleep |
| DISCONNECTED during SOS | Failsafe burst on Alert char |

## Security (Production Hardening)

- Enable LE Secure Connections + bonding
- Rotate keys per user
- Sign critical commands (HMAC in packet payload)
- Rate-limit command writes
