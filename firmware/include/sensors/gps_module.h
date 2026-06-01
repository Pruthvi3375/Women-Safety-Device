#pragma once

#include <cstdint>

struct GpsFix {
  bool valid;
  double latitude;
  double longitude;
  float altitudeM;
  uint8_t satellites;
};

class GpsModule {
 public:
  bool begin();
  void update();
  GpsFix fix() const;

 private:
  GpsFix last_{};
};
