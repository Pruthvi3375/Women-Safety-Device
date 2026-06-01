#pragma once

enum class DeviceState {
  BOOT,
  CALIBRATING,
  IDLE,
  TRACKING,
  SOS_ACTIVE,
  TAMPER_ALERT,
  LOW_POWER,
  FAILSAFE,
};

class StateMachine {
 public:
  void begin();
  void tick();
  DeviceState state() const { return state_; }

 private:
  void transition(DeviceState next);
  void handleEvent(const struct Event& e);
  void publishTelemetry();
  void triggerFailsafe(const char* reason);

  DeviceState state_{DeviceState::BOOT};
  uint32_t seq_{0};
  uint32_t lastTelemetryMs_{0};
  uint32_t failsafeCount_{0};
};
