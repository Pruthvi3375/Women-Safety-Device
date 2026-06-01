#pragma once

#include <cstdint>

class HeartRateModule {
 public:
  bool begin();
  void update();
  uint8_t bpm() const;
  bool isValid() const;

 private:
  uint8_t bpm_{0};
  bool valid_{false};
};
