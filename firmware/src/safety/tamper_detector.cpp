#include "safety/tamper_detector.h"
#include "config/pins.h"
#include "config/thresholds.h"
#include <Arduino.h>

void TamperDetector::begin() {
  pinMode(pins::TAMPER_SENSE, INPUT_PULLUP);
  secure_ = digitalRead(pins::TAMPER_SENSE) == HIGH;
  opened_ = false;
}

void TamperDetector::update() {
  bool nowSecure = digitalRead(pins::TAMPER_SENSE) == HIGH;
  uint32_t t = millis();
  if (nowSecure != secure_ && (t - lastChangeMs_) > thresholds::TAMPER_DEBOUNCE_MS) {
    secure_ = nowSecure;
    lastChangeMs_ = t;
    if (!secure_) opened_ = true;
  }
}

bool TamperDetector::isSecure() const { return secure_; }
bool TamperDetector::wasOpened() const { return opened_; }
void TamperDetector::clearOpened() { opened_ = false; }
