#include "sensors/heart_rate_module.h"
#include "config/thresholds.h"
#include <Arduino.h>
#include <cmath>

bool HeartRateModule::begin() {
  valid_ = false;
  bpm_ = 0;
  return true;
}

void HeartRateModule::update() {
#if defined(USE_MOCK_SENSORS) && USE_MOCK_SENSORS == 1
  bpm_ = 72 + (uint8_t)(sin(millis() / 8000.0) * 8);
  valid_ = bpm_ >= thresholds::HR_MIN_VALID && bpm_ <= thresholds::HR_MAX_VALID;
#else
  // Wire MAX30102 / pulse sensor here; stub until hardware present
  valid_ = false;
#endif
}

uint8_t HeartRateModule::bpm() const { return bpm_; }
bool HeartRateModule::isValid() const { return valid_; }
