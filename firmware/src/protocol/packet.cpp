#include "protocol/packet.h"
#include <cstring>

namespace protocol {

uint16_t crc16(const uint8_t* data, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i < len; i++) {
    crc ^= data[i];
    for (int b = 0; b < 8; b++) {
      crc = (crc & 1) ? (crc >> 1) ^ 0xA001 : crc >> 1;
    }
  }
  return crc;
}

static size_t writeFrame(uint8_t* out, size_t cap, MessageType type, uint32_t deviceId, uint32_t seq,
                         const void* payload, uint16_t payloadLen) {
  if (cap < sizeof(PacketHeader) + payloadLen + 2) return 0;

  PacketHeader hdr{};
  hdr.sync0 = SYNC_BYTE_0;
  hdr.sync1 = SYNC_BYTE_1;
  hdr.version = PROTOCOL_VERSION;
  hdr.msgType = static_cast<uint8_t>(type);
  hdr.length = payloadLen;
  hdr.deviceId = deviceId;
  hdr.seq = seq;

  size_t off = 0;
  memcpy(out + off, &hdr, sizeof(hdr));
  off += sizeof(hdr);
  if (payloadLen > 0 && payload) {
    memcpy(out + off, payload, payloadLen);
    off += payloadLen;
  }
  uint16_t crc = crc16(out, off);
  out[off++] = crc & 0xFF;
  out[off++] = (crc >> 8) & 0xFF;
  return off;
}

size_t buildTelemetry(uint8_t* out, size_t cap, const TelemetryPayload& p, uint32_t deviceId, uint32_t seq) {
  return writeFrame(out, cap, MessageType::TELEMETRY, deviceId, seq, &p, sizeof(p));
}

size_t buildSosAlert(uint8_t* out, size_t cap, const SosPayload& p, uint32_t deviceId, uint32_t seq) {
  return writeFrame(out, cap, MessageType::SOS_ALERT, deviceId, seq, &p, sizeof(p));
}

bool parsePacket(const uint8_t* data, size_t len, PacketHeader& hdr, const uint8_t*& payload, size_t& payloadLen) {
  if (len < sizeof(PacketHeader) + 2) return false;
  memcpy(&hdr, data, sizeof(hdr));
  if (hdr.sync0 != SYNC_BYTE_0 || hdr.sync1 != SYNC_BYTE_1) return false;
  if (hdr.version != PROTOCOL_VERSION) return false;
  if (sizeof(PacketHeader) + hdr.length + 2 > len) return false;
  payload = data + sizeof(PacketHeader);
  payloadLen = hdr.length;
  uint16_t recvCrc = data[sizeof(PacketHeader) + hdr.length] | (data[sizeof(PacketHeader) + hdr.length + 1] << 8);
  uint16_t calc = crc16(data, sizeof(PacketHeader) + hdr.length);
  return recvCrc == calc;
}

}  // namespace protocol
