#include "power/battery_monitor.h"
#include "config/pins.h"
#include <Arduino.h>

void BatteryMonitor::begin() {
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);
}

void BatteryMonitor::update() {
#if defined(USE_MOCK_SENSORS) && USE_MOCK_SENSORS == 1
  pct_ = 85 - (uint8_t)((millis() / 600000) % 20);
  volts_ = 3.7f + (pct_ / 100.0f) * 0.5f;
#else
  int raw = analogRead(pins::BATTERY_ADC);
  volts_ = (raw / 4095.0f) * 3.3f * 2.0f;  // assume 2:1 divider, 4.2V max
  if (volts_ >= 4.15f) pct_ = 100;
  else if (volts_ <= 3.40f) pct_ = 0;
  else pct_ = (uint8_t)((volts_ - 3.40f) / (4.15f - 3.40f) * 100.0f);
#endif
}

uint8_t BatteryMonitor::percent() const { return pct_; }
float BatteryMonitor::voltage() const { return volts_; }
