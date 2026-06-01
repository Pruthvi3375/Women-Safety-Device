#include "sensors/gps_module.h"
#include "config/pins.h"
#include <Arduino.h>
#include <cmath>

#if !defined(USE_MOCK_SENSORS) || USE_MOCK_SENSORS == 0
#include <HardwareSerial.h>
#include <TinyGPSPlus.h>
static HardwareSerial GpsSerial(2);
static TinyGPSPlus gps;
#endif

bool GpsModule::begin() {
#if !defined(USE_MOCK_SENSORS) || USE_MOCK_SENSORS == 0
#ifdef USE_HARDWARE_GPS
  GpsSerial.begin(9600, SERIAL_8N1, pins::GPS_RX, pins::GPS_TX);
#endif
#endif
  last_.valid = false;
  return true;
}

void GpsModule::update() {
#if defined(USE_MOCK_SENSORS) && USE_MOCK_SENSORS == 1
  last_.valid = true;
  last_.latitude = 28.6139 + (sin(millis() / 60000.0) * 0.001);
  last_.longitude = 77.2090 + (cos(millis() / 60000.0) * 0.001);
  last_.altitudeM = 220.0f;
  last_.satellites = 8;
#else
#ifdef USE_HARDWARE_GPS
  while (GpsSerial.available()) gps.encode(GpsSerial.read());
  if (gps.location.isValid()) {
    last_.valid = true;
    last_.latitude = gps.location.lat();
    last_.longitude = gps.location.lng();
    last_.altitudeM = gps.altitude.meters();
    last_.satellites = gps.satellites.value();
  }
#endif
#endif
}

GpsFix GpsModule::fix() const { return last_; }
