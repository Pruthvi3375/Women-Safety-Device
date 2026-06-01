#pragma once

class TamperDetector {
 public:
  void begin();
  void update();
  bool isSecure() const;
  bool wasOpened() const;
  void clearOpened();

 private:
  bool secure_{true};
  bool opened_{false};
  uint32_t lastChangeMs_{0};
};
