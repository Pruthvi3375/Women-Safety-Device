#include "ble/gatt_server.h"
#include <Arduino.h>
#include <NimBLEDevice.h>

// SafeWatch BLE GATT — see docs/BLE_PROTOCOL.md
namespace {
constexpr char kServiceUuid[] = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
constexpr char kTelemetryUuid[] = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";  // NOTIFY
constexpr char kAlertUuid[] = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";     // NOTIFY
constexpr char kCommandUuid[] = "6e400004-b5a3-f393-e0a9-e50e24dcca9e";    // WRITE
constexpr char kDeviceInfoUuid[] = "6e400005-b5a3-f393-e0a9-e50e24dcca9e"; // READ

NimBLECharacteristic* chrTelemetry = nullptr;
NimBLECharacteristic* chrAlert = nullptr;
GattServer* g_instance = nullptr;

class ServerCallbacks : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer* pServer, NimBLEConnInfo& connInfo) override {
    if (g_instance) g_instance->setConnected(true);
    Serial.println("[BLE] Connected");
  }
  void onDisconnect(NimBLEServer* pServer, NimBLEConnInfo& connInfo, int reason) override {
    if (g_instance) g_instance->setConnected(false);
    Serial.printf("[BLE] Disconnected reason=%d\n", reason);
    NimBLEDevice::startAdvertising();
  }
};

class CommandCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic* chr, NimBLEConnInfo& connInfo) override {
    std::string v = chr->getValue();
    if (v.empty() || !g_instance || !g_instance->cmdHandler_) return;
    g_instance->cmdHandler_(static_cast<uint8_t>(v[0]), reinterpret_cast<const uint8_t*>(v.data() + 1), v.size() - 1);
  }
};
}  // namespace

bool GattServer::begin(uint32_t deviceId) {
  g_instance = this;
  deviceId_ = deviceId;

  char name[32];
  snprintf(name, sizeof(name), "SafeWatch-%04X", static_cast<unsigned>(deviceId & 0xFFFF));

  NimBLEDevice::init(name);
  NimBLEDevice::setPower(ESP_PWR_LVL_P9);
  NimBLEServer* server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCallbacks());

  NimBLEService* svc = server->createService(kServiceUuid);
  chrTelemetry = svc->createCharacteristic(kTelemetryUuid, NIMBLE_PROPERTY::NOTIFY);
  chrAlert = svc->createCharacteristic(kAlertUuid, NIMBLE_PROPERTY::NOTIFY);
  auto* chrCmd = svc->createCharacteristic(kCommandUuid, NIMBLE_PROPERTY::WRITE);
  chrCmd->setCallbacks(new CommandCallbacks());
  svc->createCharacteristic(kDeviceInfoUuid, NIMBLE_PROPERTY::READ);

  svc->start();

  NimBLEAdvertising* adv = NimBLEDevice::getAdvertising();
  adv->addServiceUUID(kServiceUuid);
  adv->setScanResponse(true);
  adv->start();

  Serial.printf("[BLE] Advertising as %s deviceId=%08lX\n", name, static_cast<unsigned long>(deviceId));
  return true;
}

void GattServer::loop() {
  // NimBLE runs async; nothing required each tick
}

bool GattServer::notifyTelemetry(const uint8_t* data, size_t len) {
  if (!connected_ || !chrTelemetry) return false;
  chrTelemetry->setValue(data, len);
  return chrTelemetry->notify();
}

bool GattServer::notifyAlert(const uint8_t* data, size_t len) {
  if (!chrAlert) return false;
  chrAlert->setValue(data, len);
  return chrAlert->notify();
}

bool GattServer::isConnected() const { return connected_; }

void GattServer::onCommand(CommandHandler handler) { cmdHandler_ = std::move(handler); }
