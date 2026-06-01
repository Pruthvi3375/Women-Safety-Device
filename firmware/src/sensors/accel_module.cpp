#include "sensors/accel_module.h"
#include "config/pins.h"
#include "config/thresholds.h"
#include <Arduino.h>
#include <Wire.h>
#include <math.h>

#if !defined(USE_MOCK_SENSORS) || USE_MOCK_SENSORS == 0
#include <Adafruit_Sensor.h>
#include <Adafruit_ADXL345.h>
static Adafruit_ADXL345 accel = Adafruit_ADXL345();
#endif

bool AccelModule::begin() {
#if !defined(USE_MOCK_SENSORS) || USE_MOCK_SENSORS == 0
  Wire.begin(pins::I2C_SDA, pins::I2C_SCL);
  if (!accel.begin()) return false;
  accel.setRange(ADXL345_RANGE_16_G);
#endif
  return true;
}

void AccelModule::calibrate(uint16_t samples) {
  float sx = 0, sy = 0, sz = 0;
  for (uint16_t i = 0; i < samples; i++) {
    update();
    sx += last_.xMg;
    sy += last_.yMg;
    sz += last_.zMg;
    delay(5);
  }
  offX_ = sx / samples;
  offY_ = sy / samples;
  offZ_ = sz / samples - 1000.0f;  // 1g on Z when flat
  calibrated_ = true;
}

void AccelModule::update() {
#if defined(USE_MOCK_SENSORS) && USE_MOCK_SENSORS == 1
  float t = millis() / 1000.0f;
  last_.xMg = sin(t) * 50.0f;
  last_.yMg = cos(t) * 30.0f;
  last_.zMg = 1000.0f + sin(t * 2) * 20.0f;
#else
  sensors_event_t e;
  accel.getEvent(&e);
  last_.xMg = e.acceleration.x * 101.93f;
  last_.yMg = e.acceleration.y * 101.93f;
  last_.zMg = e.acceleration.z * 101.93f;
#endif
  if (calibrated_) {
    last_.xMg -= offX_;
    last_.yMg -= offY_;
    last_.zMg -= offZ_;
  }
  last_.magnitudeMg = sqrtf(last_.xMg * last_.xMg + last_.yMg * last_.yMg + last_.zMg * last_.zMg);
}

AccelSample AccelModule::sample() const { return last_; }

bool AccelModule::isFallCandidate() const {
  return last_.magnitudeMg > thresholds::ACCEL_FALL_G * 1000.0f;
}

bool AccelModule::isAbnormalMotion() const {
  return last_.magnitudeMg > thresholds::ACCEL_IMPACT_G * 1000.0f;
}
