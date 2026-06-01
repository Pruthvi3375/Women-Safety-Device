#pragma once

class BatteryMonitor {
 public:
  void begin();
  void update();
  uint8_t percent() const;
  float voltage() const;

 private:
  uint8_t pct_{100};
  float volts_{4.2f};
};
