#include "safety/sos_trigger.h"
#include "config/pins.h"
#include "config/thresholds.h"
#include <Arduino.h>

void SosTrigger::begin() {
  pinMode(pins::SOS_BUTTON, INPUT_PULLUP);
  active_ = false;
  triggered_ = false;
}

void SosTrigger::update() {
  bool pressed = digitalRead(pins::SOS_BUTTON) == LOW;
  uint32_t now = millis();

  if (pressed) {
    if (pressStartMs_ == 0) pressStartMs_ = now;
    if (now - pressStartMs_ >= thresholds::SOS_HOLD_MS) {
      active_ = true;
      triggered_ = true;
    }
  } else {
    pressStartMs_ = 0;
    active_ = false;
  }
}

bool SosTrigger::isActive() const { return active_; }
bool SosTrigger::wasTriggered() const { return triggered_; }
void SosTrigger::clearTrigger() { triggered_ = false; }
