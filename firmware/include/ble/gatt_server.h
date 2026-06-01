#pragma once

#include <cstdint>
#include <functional>

class GattServer {
 public:
  using CommandHandler = std::function<void(uint8_t cmd, const uint8_t* data, size_t len)>;

  bool begin(uint32_t deviceId);
  void loop();
  bool notifyTelemetry(const uint8_t* data, size_t len);
  bool notifyAlert(const uint8_t* data, size_t len);
  bool isConnected() const;
  void onCommand(CommandHandler handler);
  void setConnected(bool c) { connected_ = c; }

 private:
  uint32_t deviceId_{0};
  bool connected_{false};
  CommandHandler cmdHandler_;
};
