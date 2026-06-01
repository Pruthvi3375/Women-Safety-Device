#pragma once

#include <cstdint>

namespace thresholds {

// Accelerometer — fall / struggle heuristic (mg after calibration offset)
constexpr float ACCEL_FALL_G = 2.5f;
constexpr float ACCEL_IMPACT_G = 3.2f;
constexpr uint32_t MOTION_DEBOUNCE_MS = 800;

// Heart rate (BPM)
constexpr uint8_t HR_MIN_VALID = 45;
constexpr uint8_t HR_MAX_VALID = 200;
constexpr uint8_t HR_CRITICAL_LOW = 50;
constexpr uint8_t HR_CRITICAL_HIGH = 160;

// Battery (%)
constexpr uint8_t BATTERY_LOW_PCT = 20;
constexpr uint8_t BATTERY_CRITICAL_PCT = 10;

// GPS
constexpr uint32_t GPS_FIX_TIMEOUT_MS = 120000;
constexpr uint32_t GPS_PUBLISH_INTERVAL_MS = 10000;

// Power
constexpr uint32_t IDLE_LIGHT_SLEEP_MS = 30000;
constexpr uint32_t TELEMETRY_INTERVAL_MS = 5000;
constexpr uint32_t HEARTBEAT_INTERVAL_MS = 60000;

// SOS
constexpr uint32_t SOS_HOLD_MS = 3000;
constexpr uint32_t SOS_COOLDOWN_MS = 10000;

// Tamper
constexpr uint32_t TAMPER_DEBOUNCE_MS = 50;

}  // namespace thresholds
