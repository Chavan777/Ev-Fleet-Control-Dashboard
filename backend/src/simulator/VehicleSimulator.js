/**
 * 🚀 VEHICLE SIMULATOR — Physics engine for 100 EV vehicles
 * Handles: movement, battery drain, temperature, cleaning dispatch
 */
const {
  FLEET_SIZE,
  MAP_CENTER,
  MAP_RADIUS_KM,
  SPEED_MIN,
  SPEED_MAX,
  DRAIN_BASE,
  DRAIN_PER_KMH,
  DRAIN_TEMP_PENALTY,
  DRAIN_IDLE_FACTOR,
  CHARGE_RATE,
  TEMP_WARN,
  STATUS,
  VEHICLE_MODELS,
} = require("../config/constants");

const KM_TO_DEG_LAT = 1 / 111;
const KM_TO_DEG_LNG = 1 / (111 * Math.cos((MAP_CENTER.lat * Math.PI) / 180));

// Bengaluru road zone names for realism
const ZONES = [
  "MG Road",
  "Koramangala",
  "Indiranagar",
  "Whitefield",
  "Hebbal",
  "Electronic City",
  "HSR Layout",
  "Jayanagar",
  "BTM Layout",
  "Marathahalli",
];

class VehicleSimulator {
  constructor() {
    this.vehicles = new Map();
    this._initializeFleet();
  }

  _initializeFleet() {
    for (let i = 1; i <= FLEET_SIZE; i++) {
      const id = `EV-${String(i).padStart(3, "0")}`;
      this.vehicles.set(id, this._createVehicle(id, i));
    }
    console.log(
      `[Simulator] ✅ Initialized ${FLEET_SIZE} vehicles in Bengaluru`,
    );
  }

  _createVehicle(id, index) {
    const { lat, lng } = this._randomPositionNearCenter();
    // Assign real vehicle model cycling through pool
    const modelData = VEHICLE_MODELS[index % VEHICLE_MODELS.length];
    const zone = ZONES[Math.floor(Math.random() * ZONES.length)];

    return {
      id,
      // Real vehicle identity
      brand: modelData.brand,
      model: modelData.model,
      vehicleColor: modelData.color,
      vehicleType: modelData.type,
      maxRange: modelData.maxRange,
      seats: modelData.seats,
      plateNumber: `KA${String(Math.floor(Math.random() * 99)).padStart(2, "0")}EV${String(index).padStart(4, "0")}`,
      zone,
      // Position
      latitude: parseFloat(lat.toFixed(6)),
      longitude: parseFloat(lng.toFixed(6)),
      // Motion
      speed: this._rand(15, 55),
      heading: this._rand(0, 360),
      heading_change_counter: 0,
      // Energy
      battery_level: this._rand(30, 95),
      battery_drain_rate: this._rand(0.06, 0.12),
      temperature: this._rand(24, 36),
      // State
      status: STATUS.ACTIVE,
      assigned_station: null,
      teleoperation_reason: null,
      alert_active: false,
      // Derived (filled by DecisionEngine)
      predictive_range_km: 0,
      routing_cost: 0,
      priority: "NORMAL",
      // Advanced features
      trips_completed: Math.floor(Math.random() * 50),
      distance_traveled_km: parseFloat((Math.random() * 500).toFixed(1)),
      trip_demand: parseFloat(this._rand(10, 90).toFixed(1)),
      passenger_rating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)),
      cleaning_score: parseFloat(this._rand(60, 100).toFixed(1)), // 0-100, lower = needs cleaning
      cleaning_dispatch_at: null,
      last_cleaned: Date.now() - Math.floor(Math.random() * 3600000),
      // WebRTC simulation
      webrtc_session_id: null,
      takeover_active: false,
      takeover_operator: null,
      takeover_latency_ms: null,
      // Telemetry extras
      odometer_km: parseFloat((Math.random() * 80000).toFixed(1)),
      tire_pressure: [32, 33, 31, 32].map(
        (p) => p + Math.floor(Math.random() * 3 - 1),
      ),
      cabin_humidity: parseFloat(this._rand(40, 70).toFixed(1)),
    };
  }

  tick() {
    for (const [, v] of this.vehicles) {
      if (v.status === STATUS.CHARGING) {
        this._simulateCharging(v);
      } else if (v.status === STATUS.CLEANING) {
        this._simulateCleaning(v);
      } else {
        this._simulateMovement(v);
        this._simulateBatteryDrain(v);
        this._simulateTemperature(v);
        this._simulateDemand(v);
        this._simulateCleaningScore(v);
      }
    }
    return this.getFleetSnapshot();
  }

  _simulateMovement(v) {
    if (
      v.status === STATUS.IDLE ||
      v.status === STATUS.ALERT ||
      v.status === STATUS.MANUAL
    ) {
      v.speed = Math.max(0, v.speed - this._rand(2, 5));
      return;
    }
    if (Math.random() < 0.15) {
      v.speed = Math.max(
        SPEED_MIN,
        Math.min(SPEED_MAX, v.speed + this._rand(-10, 10)),
      );
    }
    v.heading_change_counter++;
    if (v.heading_change_counter > this._rand(5, 15)) {
      v.heading = (v.heading + this._rand(-45, 45) + 360) % 360;
      v.heading_change_counter = 0;
    }
    const distanceKm = (v.speed / 3600) * 2;
    const headingRad = (v.heading * Math.PI) / 180;
    v.latitude += distanceKm * KM_TO_DEG_LAT * Math.cos(headingRad);
    v.longitude += distanceKm * KM_TO_DEG_LNG * Math.sin(headingRad);
    v.distance_traveled_km = parseFloat(
      (v.distance_traveled_km + distanceKm).toFixed(1),
    );
    v.odometer_km = parseFloat((v.odometer_km + distanceKm).toFixed(1));

    // Boundary check — steer back if too far from Bengaluru center
    const dLat = v.latitude - MAP_CENTER.lat;
    const dLng = v.longitude - MAP_CENTER.lng;
    const dist = Math.sqrt(
      (dLat / KM_TO_DEG_LAT) ** 2 + (dLng / KM_TO_DEG_LNG) ** 2,
    );
    if (dist > MAP_RADIUS_KM * 1.2) {
      v.heading = ((Math.atan2(-dLng, -dLat) * 180) / Math.PI + 360) % 360;
    }
    v.latitude = parseFloat(v.latitude.toFixed(6));
    v.longitude = parseFloat(v.longitude.toFixed(6));
  }

  _simulateBatteryDrain(v) {
    if (v.battery_level <= 0) return;
    let drain = DRAIN_BASE;
    if (v.speed > 30) drain += (v.speed - 30) * DRAIN_PER_KMH;
    if (v.temperature > TEMP_WARN) drain += DRAIN_TEMP_PENALTY;
    if (v.status === STATUS.IDLE) drain *= DRAIN_IDLE_FACTOR;
    drain *= 0.9 + v.battery_drain_rate;
    v.battery_level = parseFloat(
      Math.max(0, v.battery_level - drain).toFixed(2),
    );
  }

  _simulateTemperature(v) {
    const speedHeat = v.speed > 50 ? 0.3 : 0;
    const batteryHeat = v.battery_level < 20 ? 0.4 : 0;
    const ambient = 0.1; // India ambient heat bias
    const delta = (Math.random() - 0.47) * 0.5;
    v.temperature = parseFloat(
      Math.max(
        20,
        Math.min(65, v.temperature + speedHeat + batteryHeat + ambient + delta),
      ).toFixed(1),
    );
  }

  _simulateCharging(v) {
    v.speed = 0;
    v.battery_level = parseFloat(
      Math.min(100, v.battery_level + CHARGE_RATE).toFixed(2),
    );
    v.temperature = parseFloat(Math.max(22, v.temperature - 0.3).toFixed(1));
    if (v.battery_level >= 100) {
      v.status = STATUS.ACTIVE;
      v.assigned_station = null;
    }
  }

  // 🔧 Cleaning simulation — takes ~5 ticks (10 seconds simulated)
  _simulateCleaning(v) {
    v.speed = 0;
    v.cleaning_score = Math.min(100, v.cleaning_score + 8); // recovers score
    if (v.cleaning_score >= 95) {
      v.status = STATUS.IDLE;
      v.last_cleaned = Date.now();
      v.cleaning_dispatch_at = null;
    }
  }

  _simulateDemand(v) {
    v.trip_demand = parseFloat(
      Math.max(
        0,
        Math.min(100, v.trip_demand + (Math.random() - 0.49) * 4),
      ).toFixed(1),
    );
    // Complete a trip roughly every 30km
    const tripThreshold = (v.trips_completed + 1) * 30;
    if (v.distance_traveled_km > tripThreshold) {
      v.trips_completed++;
      v.passenger_rating = parseFloat(
        Math.max(
          1,
          Math.min(5, v.passenger_rating + (Math.random() - 0.4) * 0.2),
        ).toFixed(1),
      );
    }
  }

  // Cleaning score degrades with distance (cabin gets dirty)
  _simulateCleaningScore(v) {
    const degradation = 0.002 * v.speed;
    v.cleaning_score = parseFloat(
      Math.max(0, v.cleaning_score - degradation).toFixed(1),
    );
    v.cabin_humidity = parseFloat(
      Math.max(
        30,
        Math.min(90, v.cabin_humidity + (Math.random() - 0.5) * 0.5),
      ).toFixed(1),
    );
  }

  applyDecision(vehicleId, updates) {
    const v = this.vehicles.get(vehicleId);
    if (v) Object.assign(v, updates);
  }

  getFleetSnapshot() {
    return Array.from(this.vehicles.values()).map((v) => ({ ...v }));
  }

  getVehicle(id) {
    return this.vehicles.get(id);
  }
  _rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  _randomPositionNearCenter() {
    const r = MAP_RADIUS_KM * Math.sqrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    return {
      lat: MAP_CENTER.lat + r * KM_TO_DEG_LAT * Math.cos(theta),
      lng: MAP_CENTER.lng + r * KM_TO_DEG_LNG * Math.sin(theta),
    };
  }
}

module.exports = VehicleSimulator;
