#pragma once

#include "events/event_types.h"
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <functional>

constexpr size_t EVENT_QUEUE_DEPTH = 32;

class EventBus {
 public:
  using Handler = std::function<void(const Event&)>;

  bool begin();
  bool publish(const Event& e);
  bool subscribe(EventType type, Handler handler);
  void process(uint32_t maxEvents = 8);

 private:
  QueueHandle_t queue_{nullptr};
  static void dispatchTask(void* arg);
};

extern EventBus g_events;
