#include "events/event_bus.h"
#include <Arduino.h>
#include <vector>

EventBus g_events;

namespace {
struct Subscription {
  EventType type;
  EventBus::Handler handler;
};
std::vector<Subscription> g_subs;
}  // namespace

bool EventBus::begin() {
  queue_ = xQueueCreate(EVENT_QUEUE_DEPTH, sizeof(Event));
  if (!queue_) return false;
  xTaskCreatePinnedToCore(dispatchTask, "evt_dispatch", 4096, this, 5, nullptr, 1);
  return true;
}

bool EventBus::publish(const Event& e) {
  if (!queue_) return false;
  Event copy = e;
  if (copy.priority == EventPriority::NORMAL && copy.type != EventType::NONE) {
    copy.priority = priorityFor(copy.type);
  }
  if (copy.timestampMs == 0) copy.timestampMs = millis();
  BaseType_t wait = copy.priority >= EventPriority::CRITICAL ? 0 : pdMS_TO_TICKS(10);
  return xQueueSend(queue_, &copy, wait) == pdTRUE;
}

bool EventBus::subscribe(EventType type, Handler handler) {
  g_subs.push_back({type, std::move(handler)});
  return true;
}

void EventBus::process(uint32_t maxEvents) {
  Event e;
  for (uint32_t i = 0; i < maxEvents; i++) {
    if (xQueueReceive(queue_, &e, 0) != pdTRUE) break;
    for (const auto& sub : g_subs) {
      if (sub.type == e.type) sub.handler(e);
    }
  }
}

void EventBus::dispatchTask(void* arg) {
  auto* bus = static_cast<EventBus*>(arg);
  for (;;) {
    bus->process(16);
    vTaskDelay(pdMS_TO_TICKS(5));
  }
}
