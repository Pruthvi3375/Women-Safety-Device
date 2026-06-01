#pragma once

class SosTrigger {
 public:
  void begin();
  void update();
  bool isActive() const;
  bool wasTriggered() const;
  void clearTrigger();

 private:
  bool active_{false};
  bool triggered_{false};
  uint32_t pressStartMs_{0};
};
