/**
 * Women Safety Wearable — ESP32 Firmware
 * Modular architecture: sensors → events → state machine → BLE → mobile app → backend
 */

#include <Arduino.h>
#include <WiFi.h>
#include <esp_system.h>

#include "app/state_machine.h"
#include "ble/gatt_server.h"
#include "events/event_bus.h"
#include "power/battery_monitor.h"
#include "safety/sos_trigger.h"
#include "safety/tamper_detector.h"
#include "sensors/accel_module.h"
#include "sensors/gps_module.h"
#include "sensors/heart_rate_module.h"

GpsModule g_gps;
AccelModule g_accel;
HeartRateModule g_hr;
SosTrigger g_sos;
TamperDetector g_tamper;
BatteryMonitor g_battery;
GattServer g_ble;
StateMachine g_app;
uint32_t g_deviceId = 0;

static uint32_t deriveDeviceId() {
  uint64_t mac = ESP.getEfuseMac();
  return static_cast<uint32_t>(mac ^ (mac >> 32));
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println();
  Serial.println("=== SafeWatch ESP32 Firmware ===");
#if defined(WOMEN_SAFETY_FW_VERSION)
  Serial.printf("Version: %s\n", WOMEN_SAFETY_FW_VERSION);
#endif
#if defined(USE_MOCK_SENSORS) && USE_MOCK_SENSORS == 1
  Serial.println("Mode: MOCK sensors (no hardware required)");
#endif

  WiFi.mode(WIFI_OFF);
  btStop();  // Classic BT off — NimBLE only

  g_deviceId = deriveDeviceId();
  Serial.printf("Device ID: %08lX (use in mobile app pairing)\n", static_cast<unsigned long>(g_deviceId));

  if (!g_events.begin()) {
    Serial.println("FATAL: event bus init failed");
    return;
  }

  g_gps.begin();
  g_accel.begin();
  g_hr.begin();
  g_sos.begin();
  g_tamper.begin();
  g_battery.begin();

  g_ble.begin(g_deviceId);
  g_ble.onCommand([](uint8_t cmd, const uint8_t* data, size_t len) {
    Serial.printf("[BLE] Command 0x%02X len=%u\n", cmd, static_cast<unsigned>(len));
    if (cmd == 0x01) {  // CALIBRATE_ACCEL
      g_accel.calibrate();
    }
  });

  g_app.begin();
  Serial.println("Ready. Pair via mobile app using Device ID above.");
}

void loop() {
  g_app.tick();
  g_ble.loop();
  delay(10);
}
