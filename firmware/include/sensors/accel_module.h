#pragma once

struct AccelSample {
  float xMg, yMg, zMg;
  float magnitudeMg;
};

class AccelModule {
 public:
  bool begin();
  void calibrate(uint16_t samples = 200);
  void update();
  AccelSample sample() const;
  bool isFallCandidate() const;
  bool isAbnormalMotion() const;

 private:
  AccelSample last_{};
  float offX_{0}, offY_{0}, offZ_{0};
  bool calibrated_{false};
};
