#pragma once

#include <cstddef>
#include <cstdint>

/**
 * Binary BLE telemetry / alert framing (little-endian).
 * Mobile app parses and forwards to backend REST API.
 *
 * See docs/PACKET_FORMAT.md for full specification.
 */

namespace protocol {

constexpr uint8_t SYNC_BYTE_0 = 0x53;  // 'S'
constexpr uint8_t SYNC_BYTE_1 = 0x46;  // 'F'
constexpr uint8_t PROTOCOL_VERSION = 1;

enum class MessageType : uint8_t {
  TELEMETRY = 0x01,
  SOS_ALERT = 0x02,
  TAMPER_ALERT = 0x03,
  HEART_RATE_ALERT = 0x04,
  MOTION_ALERT = 0x05,
  BATTERY_STATUS = 0x06,
  DEVICE_INFO = 0x07,
  ACK = 0x10,
  NACK = 0x11,
  COMMAND_RESPONSE = 0x12,
};

enum class AlertFlags : uint8_t {
  NONE = 0,
  FAILSAFE = 1 << 0,
  REPEAT = 1 << 1,
  GPS_VALID = 1 << 2,
  BLE_CONNECTED = 1 << 3,
};

#pragma pack(push, 1)

struct PacketHeader {
  uint8_t sync0;
  uint8_t sync1;
  uint8_t version;
  uint8_t msgType;
  uint16_t length;   // payload bytes only
  uint32_t deviceId; // truncated hash of MAC (stable ID for pairing)
  uint32_t seq;
};

struct TelemetryPayload {
  int32_t latitudeE7;
  int32_t longitudeE7;
  int16_t altitudeDm;
  uint8_t gpsSats;
  uint8_t heartRateBpm;
  uint8_t batteryPct;
  uint8_t flags;
  int16_t accelXmg;
  int16_t accelYmg;
  int16_t accelZmg;
  uint8_t tamperState;  // 0=secure 1=open
  uint8_t sosState;     // 0=idle 1=active
  uint32_t uptimeSec;
};

struct SosPayload {
  uint8_t triggerSource;  // 0=button 1=tamper 2=fall 3=hr 4=failsafe
  uint8_t flags;
  int32_t latitudeE7;
  int32_t longitudeE7;
  uint32_t holdDurationMs;
};

struct DeviceInfoPayload {
  char firmwareVer[16];
  char model[16];
  uint8_t hwRevision;
  uint8_t capabilities;  // bitmask: GPS|HR|ACCEL|TAMPER
};

#pragma pack(pop)

constexpr size_t MAX_PACKET_SIZE = 128;

uint16_t crc16(const uint8_t* data, size_t len);
size_t buildTelemetry(uint8_t* out, size_t cap, const TelemetryPayload& p, uint32_t deviceId, uint32_t seq);
size_t buildSosAlert(uint8_t* out, size_t cap, const SosPayload& p, uint32_t deviceId, uint32_t seq);
bool parsePacket(const uint8_t* data, size_t len, PacketHeader& hdr, const uint8_t*& payload, size_t& payloadLen);

}  // namespace protocol
