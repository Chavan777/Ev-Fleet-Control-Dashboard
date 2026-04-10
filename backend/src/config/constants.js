/**
 * ⚙️ SYSTEM CONSTANTS — EV Fleet Control Center (India)
 * Edit this file to change behavior across the entire system.
 */
module.exports = {
  FLEET_SIZE: 100,
  TICK_INTERVAL_MS: 2000,

  // ⚙️ Map center — Bengaluru, India
  MAP_CENTER: { lat: 12.9716, lng: 77.5946 },
  MAP_RADIUS_KM: 15,

  // 🔧 Battery thresholds (%)
  BATTERY_CRITICAL: 10,
  BATTERY_IMMEDIATE_CHARGE: 15,
  BATTERY_CONDITIONAL_CHARGE: 25,
  BATTERY_DEFERRED_CHARGE: 40,
  BATTERY_FULL: 100,

  // 🔧 Temperature thresholds (°C)
  TEMP_WARN: 38,
  TEMP_ALERT: 45,
  TEMP_CRITICAL: 55,

  SPEED_MIN: 0,
  SPEED_MAX: 80,

  // 🔧 Battery drain formula
  DRAIN_BASE: 0.08,
  DRAIN_PER_KMH: 0.003,
  DRAIN_TEMP_PENALTY: 0.02,
  DRAIN_IDLE_FACTOR: 0.2,
  CHARGE_RATE: 0.8,

  LOAD_HIGH_THRESHOLD: 0.7,
  LOAD_LOW_THRESHOLD: 0.4,

  // ⚙️ Charging stations — Bengaluru
  CHARGING_STATIONS: [
    {
      id: "CS-001",
      name: "MG Road Hub",
      lat: 12.9756,
      lng: 77.6093,
      capacity: 12,
    },
    {
      id: "CS-002",
      name: "Koramangala Depot",
      lat: 12.9352,
      lng: 77.6245,
      capacity: 10,
    },
    {
      id: "CS-003",
      name: "Whitefield Center",
      lat: 12.9698,
      lng: 77.75,
      capacity: 8,
    },
    {
      id: "CS-004",
      name: "Indiranagar Station",
      lat: 12.9784,
      lng: 77.6408,
      capacity: 12,
    },
    {
      id: "CS-005",
      name: "Electronic City Hub",
      lat: 12.8399,
      lng: 77.677,
      capacity: 10,
    },
    {
      id: "CS-006",
      name: "Hebbal EV Park",
      lat: 13.0358,
      lng: 77.597,
      capacity: 8,
    },
  ],

  // ⚙️ Real EV vehicle models pool
  VEHICLE_MODELS: [
    {
      brand: "Tesla",
      model: "Model 3",
      color: "#e2e8f0",
      maxRange: 580,
      seats: 5,
      type: "SEDAN",
    },
    {
      brand: "Tesla",
      model: "Model Y",
      color: "#94a3b8",
      maxRange: 530,
      seats: 7,
      type: "SUV",
    },
    {
      brand: "BMW",
      model: "iX",
      color: "#1e3a5f",
      maxRange: 630,
      seats: 5,
      type: "SUV",
    },
    {
      brand: "BMW",
      model: "i4",
      color: "#0f172a",
      maxRange: 590,
      seats: 5,
      type: "SEDAN",
    },
    {
      brand: "Tata",
      model: "Nexon EV",
      color: "#dc2626",
      maxRange: 312,
      seats: 5,
      type: "SUV",
    },
    {
      brand: "Tata",
      model: "Punch EV",
      color: "#2563eb",
      maxRange: 421,
      seats: 5,
      type: "SUV",
    },
    {
      brand: "Hyundai",
      model: "Creta EV",
      color: "#16a34a",
      maxRange: 473,
      seats: 5,
      type: "SUV",
    },
    {
      brand: "MG",
      model: "ZS EV",
      color: "#7c3aed",
      maxRange: 461,
      seats: 5,
      type: "SUV",
    },
    {
      brand: "Range Rover",
      model: "Sport EV",
      color: "#78350f",
      maxRange: 490,
      seats: 5,
      type: "LUXURY",
    },
    {
      brand: "Kia",
      model: "EV6",
      color: "#0e7490",
      maxRange: 708,
      seats: 5,
      type: "SEDAN",
    },
  ],

  CAMERA_FEEDS: ["FRONT", "REAR", "LEFT", "RIGHT", "INTERIOR"],

  STATUS: {
    ACTIVE: "ACTIVE",
    IDLE: "IDLE",
    CHARGING: "CHARGING",
    ALERT: "ALERT",
    MANUAL: "MANUAL",
    CLEANING: "CLEANING",
  },

  ALERT_TYPE: {
    CRITICAL_BATTERY: "CRITICAL_BATTERY",
    OVERHEATING: "OVERHEATING",
    LOW_BATTERY: "LOW_BATTERY",
    TELEOPERATION: "TELEOPERATION",
    CLEANING_REQUIRED: "CLEANING_REQUIRED",
  },

  MAX_RANGE_KM: 500,
  HISTORY_TICKS: 30,
  ROUTING: { BATTERY_WEIGHT: 0.6, TEMP_PENALTY: 20, DISTANCE_WEIGHT: 0.1 },
};
