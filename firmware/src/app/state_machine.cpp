#include "app/state_machine.h"
#include "ble/gatt_server.h"
#include "config/thresholds.h"
#include "events/event_bus.h"
#include "events/event_types.h"
#include "power/battery_monitor.h"
#include "protocol/packet.h"
#include "safety/sos_trigger.h"
#include "safety/tamper_detector.h"
#include "sensors/accel_module.h"
#include "sensors/gps_module.h"
#include "sensors/heart_rate_module.h"
#include <Arduino.h>
#include <esp_sleep.h>

extern GpsModule g_gps;
extern AccelModule g_accel;
extern HeartRateModule g_hr;
extern SosTrigger g_sos;
extern TamperDetector g_tamper;
extern BatteryMonitor g_battery;
extern GattServer g_ble;
extern uint32_t g_deviceId;

void StateMachine::begin() {
  g_events.subscribe(EventType::SOS_TRIGGERED, [this](const Event& e) { handleEvent(e); });
  g_events.subscribe(EventType::TAMPER_OPEN, [this](const Event& e) { handleEvent(e); });
  g_events.subscribe(EventType::FALL_DETECTED, [this](const Event& e) { handleEvent(e); });
  g_events.subscribe(EventType::HEART_RATE_ALERT, [this](const Event& e) { handleEvent(e); });
  g_events.subscribe(EventType::BATTERY_CRITICAL, [this](const Event& e) { handleEvent(e); });

  transition(DeviceState::CALIBRATING);
  g_accel.calibrate();
  transition(DeviceState::IDLE);
  Serial.println("[APP] Calibration complete");
}

void StateMachine::transition(DeviceState next) {
  state_ = next;
  Serial.printf("[APP] State -> %d\n", static_cast<int>(next));
}

void StateMachine::publishTelemetry() {
  auto fix = g_gps.fix();
  auto acc = g_accel.sample();

  protocol::TelemetryPayload tp{};
  if (fix.valid) {
    tp.latitudeE7 = static_cast<int32_t>(fix.latitude * 1e7);
    tp.longitudeE7 = static_cast<int32_t>(fix.longitude * 1e7);
    tp.altitudeDm = static_cast<int16_t>(fix.altitudeM * 10);
    tp.gpsSats = fix.satellites;
    tp.flags |= static_cast<uint8_t>(protocol::AlertFlags::GPS_VALID);
  }
  tp.heartRateBpm = g_hr.bpm();
  tp.batteryPct = g_battery.percent();
  tp.accelXmg = static_cast<int16_t>(acc.xMg);
  tp.accelYmg = static_cast<int16_t>(acc.yMg);
  tp.accelZmg = static_cast<int16_t>(acc.zMg);
  tp.tamperState = g_tamper.isSecure() ? 0 : 1;
  tp.sosState = g_sos.isActive() ? 1 : 0;
  tp.uptimeSec = millis() / 1000;
  if (g_ble.isConnected()) tp.flags |= static_cast<uint8_t>(protocol::AlertFlags::BLE_CONNECTED);

  uint8_t buf[protocol::MAX_PACKET_SIZE];
  size_t n = protocol::buildTelemetry(buf, sizeof(buf), tp, g_deviceId, ++seq_);
  if (n > 0) g_ble.notifyTelemetry(buf, n);
}

void StateMachine::triggerFailsafe(const char* reason) {
  failsafeCount_++;
  Serial.printf("[FAILSAFE] %s count=%lu\n", reason, static_cast<unsigned long>(failsafeCount_));
  transition(DeviceState::FAILSAFE);

  protocol::SosPayload sp{};
  sp.triggerSource = 4;
  sp.flags = static_cast<uint8_t>(protocol::AlertFlags::FAILSAFE);
  auto fix = g_gps.fix();
  if (fix.valid) {
    sp.latitudeE7 = static_cast<int32_t>(fix.latitude * 1e7);
    sp.longitudeE7 = static_cast<int32_t>(fix.longitude * 1e7);
    sp.flags |= static_cast<uint8_t>(protocol::AlertFlags::GPS_VALID);
  }
  uint8_t buf[protocol::MAX_PACKET_SIZE];
  size_t n = protocol::buildSosAlert(buf, sizeof(buf), sp, g_deviceId, ++seq_);
  for (int i = 0; i < 3; i++) {
    g_ble.notifyAlert(buf, n);
    delay(200);
  }
}

void StateMachine::handleEvent(const Event& e) {
  uint8_t buf[protocol::MAX_PACKET_SIZE];
  size_t n = 0;

  switch (e.type) {
    case EventType::SOS_TRIGGERED:
      transition(DeviceState::SOS_ACTIVE);
      {
        protocol::SosPayload sp{};
        sp.triggerSource = 0;
        sp.holdDurationMs = thresholds::SOS_HOLD_MS;
        auto fix = g_gps.fix();
        if (fix.valid) {
          sp.latitudeE7 = static_cast<int32_t>(fix.latitude * 1e7);
          sp.longitudeE7 = static_cast<int32_t>(fix.longitude * 1e7);
          sp.flags |= static_cast<uint8_t>(protocol::AlertFlags::GPS_VALID);
        }
        n = protocol::buildSosAlert(buf, sizeof(buf), sp, g_deviceId, ++seq_);
      }
      break;
    case EventType::TAMPER_OPEN:
      transition(DeviceState::TAMPER_ALERT);
      {
        protocol::SosPayload sp{};
        sp.triggerSource = 1;
        n = protocol::buildSosAlert(buf, sizeof(buf), sp, g_deviceId, ++seq_);
      }
      break;
    case EventType::FALL_DETECTED:
      {
        protocol::SosPayload sp{};
        sp.triggerSource = 2;
        n = protocol::buildSosAlert(buf, sizeof(buf), sp, g_deviceId, ++seq_);
      }
      break;
    default:
      break;
  }
  if (n > 0) {
    for (int i = 0; i < 3; i++) {
      g_ble.notifyAlert(buf, n);
      delay(100);
    }
  }
}

void StateMachine::tick() {
  uint32_t now = millis();

  g_gps.update();
  g_accel.update();
  g_hr.update();
  g_sos.update();
  g_tamper.update();
  g_battery.update();

  if (g_sos.wasTriggered()) {
    Event e{EventType::SOS_TRIGGERED, EventPriority::CRITICAL, now};
    g_events.publish(e);
    g_sos.clearTrigger();
  }
  if (g_tamper.wasOpened()) {
    Event e{EventType::TAMPER_OPEN, EventPriority::CRITICAL, now};
    g_events.publish(e);
    g_tamper.clearOpened();
  }
  if (g_accel.isFallCandidate()) {
    static uint32_t lastFall = 0;
    if (now - lastFall > thresholds::MOTION_DEBOUNCE_MS) {
      lastFall = now;
      Event e{EventType::FALL_DETECTED, EventPriority::HIGH, now};
      g_events.publish(e);
    }
  }
  if (g_hr.isValid()) {
    uint8_t bpm = g_hr.bpm();
    if (bpm < thresholds::HR_CRITICAL_LOW || bpm > thresholds::HR_CRITICAL_HIGH) {
      Event e{EventType::HEART_RATE_ALERT, EventPriority::HIGH, now, static_cast<float>(bpm)};
      g_events.publish(e);
    }
  }
  uint8_t pct = g_battery.percent();
  if (pct <= thresholds::BATTERY_CRITICAL_PCT) {
    Event e{EventType::BATTERY_CRITICAL, EventPriority::HIGH, now, static_cast<float>(pct)};
    g_events.publish(e);
  }

  if (state_ == DeviceState::SOS_ACTIVE && !g_sos.isActive()) {
    transition(DeviceState::TRACKING);
  }

  if (now - lastTelemetryMs_ >= thresholds::TELEMETRY_INTERVAL_MS) {
    lastTelemetryMs_ = now;
    if (state_ != DeviceState::LOW_POWER) publishTelemetry();
  }

  if (!g_ble.isConnected() && state_ == DeviceState::SOS_ACTIVE) {
    triggerFailsafe("BLE down during SOS");
  }

  if (g_ble.isConnected() && state_ == DeviceState::IDLE && (now % thresholds::IDLE_LIGHT_SLEEP_MS < 50)) {
    // Light sleep between telemetry when idle (optional — disabled in SOS)
    // esp_light_sleep_start();
  }
}
