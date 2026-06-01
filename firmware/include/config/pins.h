#pragma once

/**
 * Pin map — adjust for your PCB.
 * Default values target a common ESP32 DevKit + breadboard wiring guide in README.
 */

namespace pins {

// GPS NEO-6M (UART2)
constexpr int GPS_RX = 16;
constexpr int GPS_TX = 17;

// I2C bus (accelerometer, optional MAX30102 heart-rate)
constexpr int I2C_SDA = 21;
constexpr int I2C_SCL = 22;

// SOS — active-low button with internal pull-up
constexpr int SOS_BUTTON = 0;

// Tamper — strap continuity; HIGH = secure, LOW = cut
constexpr int TAMPER_SENSE = 34;

// Battery ADC (voltage divider on ADC1)
constexpr int BATTERY_ADC = 35;

// Status LED (optional)
constexpr int STATUS_LED = 2;

}  // namespace pins
