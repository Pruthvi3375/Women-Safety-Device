#pragma once

#include <cstdint>

enum class EventType : uint8_t {
  NONE = 0,

  // Safety (priority high)
  SOS_TRIGGERED,
  SOS_RELEASED,
  TAMPER_OPEN,
  TAMPER_SECURE,
  FALL_DETECTED,
  ABNORMAL_MOTION,

  // Vitals & location
  HEART_RATE_UPDATE,
  HEART_RATE_ALERT,
  GPS_FIX,
  GPS_LOST,
  LOCATION_UPDATE,

  // System
  BATTERY_UPDATE,
  BATTERY_LOW,
  BATTERY_CRITICAL,
  BLE_CONNECTED,
  BLE_DISCONNECTED,
  BLE_COMMAND,

  // Calibration / config
  CALIBRATION_DONE,
  WATCHDOG_RESET,
};

enum class EventPriority : uint8_t {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2,
  CRITICAL = 3,
};

struct Event {
  EventType type;
  EventPriority priority;
  uint32_t timestampMs;
  float value1;
  float value2;
  float value3;
  uint8_t flags;
};

inline EventPriority priorityFor(EventType t) {
  switch (t) {
    case EventType::SOS_TRIGGERED:
    case EventType::TAMPER_OPEN:
    case EventType::FALL_DETECTED:
    case EventType::HEART_RATE_ALERT:
    case EventType::BATTERY_CRITICAL:
      return EventPriority::CRITICAL;
    case EventType::ABNORMAL_MOTION:
    case EventType::BATTERY_LOW:
    case EventType::GPS_LOST:
      return EventPriority::HIGH;
    default:
      return EventPriority::NORMAL;
  }
}
