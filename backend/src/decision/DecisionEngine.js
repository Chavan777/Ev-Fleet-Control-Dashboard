/**
 * 🚀 DECISION ENGINE — Fleet brain
 * Processes all vehicles every tick: charging, alerts, takeover, cleaning dispatch
 */
const {
  BATTERY_CRITICAL,
  BATTERY_IMMEDIATE_CHARGE,
  BATTERY_CONDITIONAL_CHARGE,
  BATTERY_DEFERRED_CHARGE,
  BATTERY_FULL,
  TEMP_WARN,
  TEMP_ALERT,
  TEMP_CRITICAL,
  LOAD_HIGH_THRESHOLD,
  LOAD_LOW_THRESHOLD,
  CHARGING_STATIONS,
  STATUS,
  ALERT_TYPE,
  MAX_RANGE_KM,
  HISTORY_TICKS,
  ROUTING,
} = require("../config/constants");

class DecisionEngine {
  constructor() {
    this.tickCount = 0;
    this.chargingQueue = [];
    this.cleaningQueue = [];
    this.healthHistory = [];
    this.stationOccupancy = {};
    CHARGING_STATIONS.forEach((s) => {
      this.stationOccupancy[s.id] = new Set();
    });
  }

  process(rawVehicles) {
    this.tickCount++;
    const systemLoad = this._calcSystemLoad(rawVehicles);
    this._refreshStationOccupancy(rawVehicles);

    const alerts = [];
    const vehicles = rawVehicles.map((v) =>
      this._processVehicle(v, systemLoad, alerts),
    );

    this._updateChargingQueue(vehicles);
    this._updateCleaningQueue(vehicles);

    const healthScore = this._calcHealthScore(vehicles, alerts);
    this._recordHistory(vehicles, healthScore, alerts);

    const stations = CHARGING_STATIONS.map((s) => ({
      ...s,
      occupied: this.stationOccupancy[s.id]?.size ?? 0,
    }));

    return {
      vehicles,
      systemState: {
        tickCount: this.tickCount,
        systemLoad: Math.round(systemLoad * 100),
        healthScore,
        alerts,
        chargingQueue: [...this.chargingQueue],
        cleaningQueue: [...this.cleaningQueue],
        stations,
        healthHistory: [...this.healthHistory],
        demandSummary: this._calcDemandSummary(vehicles),
      },
    };
  }

  _processVehicle(v, systemLoad, alerts) {
    const vehicle = { ...v };

    // Release fully charged vehicles
    if (
      vehicle.battery_level >= BATTERY_FULL &&
      vehicle.status === STATUS.CHARGING
    ) {
      vehicle.status = STATUS.ACTIVE;
      vehicle.assigned_station = null;
      vehicle.alert_active = false;
      vehicle.speed = 20 + Math.random() * 20;
    }

    // Skip charging/cleaning from further decisions
    if (
      vehicle.status === STATUS.CHARGING ||
      vehicle.status === STATUS.CLEANING
    ) {
      vehicle.predictive_range_km = Math.round(
        (vehicle.battery_level / 100) * (vehicle.maxRange || MAX_RANGE_KM),
      );
      vehicle.routing_cost = this._calcRoutingCost(vehicle);
      vehicle.priority = "NORMAL";
      return vehicle;
    }

    // 🔧 Temperature decisions
    if (vehicle.temperature >= TEMP_CRITICAL) {
      vehicle.status = STATUS.MANUAL;
      vehicle.teleoperation_reason = `🌡 Critical temp ${vehicle.temperature}°C — forced takeover`;
      vehicle.alert_active = true;
      alerts.push(
        this._makeAlert(
          vehicle,
          ALERT_TYPE.OVERHEATING,
          "CRITICAL",
          `Temperature ${vehicle.temperature}°C exceeded critical limit — MANUAL mode forced`,
        ),
      );
    } else if (
      vehicle.temperature >= TEMP_ALERT &&
      vehicle.status !== STATUS.MANUAL
    ) {
      vehicle.alert_active = true;
      vehicle.teleoperation_reason =
        vehicle.teleoperation_reason || `High temp ${vehicle.temperature}°C`;
      alerts.push(
        this._makeAlert(
          vehicle,
          ALERT_TYPE.TELEOPERATION,
          "HIGH",
          `Temperature ${vehicle.temperature}°C — teleoperation recommended`,
        ),
      );
    } else if (vehicle.temperature >= TEMP_WARN) {
      alerts.push(
        this._makeAlert(
          vehicle,
          ALERT_TYPE.TELEOPERATION,
          "MEDIUM",
          `Temperature ${vehicle.temperature}°C — monitor closely`,
        ),
      );
    }

    // 🔧 Battery decisions
    if (vehicle.status !== STATUS.MANUAL) {
      if (vehicle.battery_level <= BATTERY_CRITICAL) {
        vehicle.alert_active = true;
        alerts.push(
          this._makeAlert(
            vehicle,
            ALERT_TYPE.CRITICAL_BATTERY,
            "CRITICAL",
            `Battery at ${vehicle.battery_level.toFixed(1)}% — EMERGENCY charging`,
          ),
        );
        this._assignCharging(vehicle, "IMMEDIATE");
      } else if (vehicle.battery_level <= BATTERY_IMMEDIATE_CHARGE) {
        vehicle.alert_active = true;
        alerts.push(
          this._makeAlert(
            vehicle,
            ALERT_TYPE.LOW_BATTERY,
            "HIGH",
            `Battery at ${vehicle.battery_level.toFixed(1)}% — immediate charge needed`,
          ),
        );
        this._assignCharging(vehicle, "IMMEDIATE");
      } else if (vehicle.battery_level <= BATTERY_CONDITIONAL_CHARGE) {
        if (systemLoad < LOAD_HIGH_THRESHOLD) {
          this._assignCharging(vehicle, "CONDITIONAL");
        } else {
          alerts.push(
            this._makeAlert(
              vehicle,
              ALERT_TYPE.LOW_BATTERY,
              "MEDIUM",
              `Battery at ${vehicle.battery_level.toFixed(1)}% — deferred (high load)`,
            ),
          );
          this._assignCharging(vehicle, "DEFERRED");
        }
      } else if (
        vehicle.battery_level <= BATTERY_DEFERRED_CHARGE &&
        systemLoad < LOAD_LOW_THRESHOLD
      ) {
        this._assignCharging(vehicle, "DEFERRED");
      }
    }

    // 🔧 Automated cleaning dispatch (cleaning_score < 30 triggers dispatch)
    if (
      vehicle.cleaning_score < 30 &&
      vehicle.status === STATUS.IDLE &&
      vehicle.status !== STATUS.CLEANING
    ) {
      vehicle.status = STATUS.CLEANING;
      vehicle.cleaning_dispatch_at = Date.now();
      alerts.push(
        this._makeAlert(
          vehicle,
          ALERT_TYPE.CLEANING_REQUIRED,
          "LOW",
          `Cabin hygiene score ${vehicle.cleaning_score.toFixed(0)}% — automated cleaning dispatched`,
        ),
      );
    }

    // Predictive range using vehicle's own maxRange
    vehicle.predictive_range_km = Math.round(
      (vehicle.battery_level / 100) * (vehicle.maxRange || MAX_RANGE_KM),
    );
    vehicle.routing_cost = this._calcRoutingCost(vehicle);
    vehicle.priority =
      vehicle.battery_level <= BATTERY_CRITICAL
        ? "CRITICAL"
        : vehicle.battery_level <= BATTERY_IMMEDIATE_CHARGE
          ? "HIGH"
          : vehicle.temperature >= TEMP_ALERT
            ? "HIGH"
            : vehicle.battery_level <= BATTERY_CONDITIONAL_CHARGE
              ? "MEDIUM"
              : "NORMAL";

    return vehicle;
  }

  _calcRoutingCost(vehicle) {
    let cost = 100 - vehicle.battery_level * ROUTING.BATTERY_WEIGHT;
    if (vehicle.temperature > TEMP_WARN) cost += ROUTING.TEMP_PENALTY;
    if (vehicle.status === STATUS.ALERT) cost += 30;
    if (vehicle.status === STATUS.MANUAL) cost += 50;
    if (vehicle.status === STATUS.CLEANING) cost += 20;
    return parseFloat(Math.max(0, cost).toFixed(1));
  }

  _assignCharging(vehicle, tier) {
    if (vehicle.status === STATUS.CHARGING) return;
    const station = this._findBestStation();
    if (!station) return;
    vehicle.status = STATUS.CHARGING;
    vehicle.assigned_station = station.name;
    vehicle.speed = 0;
    this.stationOccupancy[station.id].add(vehicle.id);
    const idx = this.chargingQueue.findIndex((q) => q.vehicleId === vehicle.id);
    const entry = {
      vehicleId: vehicle.id,
      tier,
      batteryLevel: vehicle.battery_level,
      station: station.name,
      stationId: station.id,
      brand: vehicle.brand,
      model: vehicle.model,
      timestamp: idx >= 0 ? this.chargingQueue[idx].timestamp : Date.now(),
    };
    if (idx >= 0) this.chargingQueue[idx] = entry;
    else this.chargingQueue.push(entry);
  }

  _findBestStation() {
    return (
      CHARGING_STATIONS.map((s) => ({
        ...s,
        free: s.capacity - (this.stationOccupancy[s.id]?.size ?? 0),
      }))
        .filter((s) => s.free > 0)
        .sort((a, b) => b.free - a.free)[0] || null
    );
  }

  _refreshStationOccupancy(vehicles) {
    CHARGING_STATIONS.forEach((s) => {
      this.stationOccupancy[s.id] = new Set();
    });
    vehicles.forEach((v) => {
      if (v.status === STATUS.CHARGING && v.assigned_station) {
        const s = CHARGING_STATIONS.find((s) => s.name === v.assigned_station);
        if (s) this.stationOccupancy[s.id].add(v.id);
      }
    });
  }

  _updateChargingQueue(vehicles) {
    const vm = new Map(vehicles.map((v) => [v.id, v]));
    this.chargingQueue = this.chargingQueue.filter((e) => {
      const v = vm.get(e.vehicleId);
      return v && v.status === STATUS.CHARGING;
    });
    const order = { IMMEDIATE: 0, CONDITIONAL: 1, DEFERRED: 2 };
    this.chargingQueue.sort(
      (a, b) =>
        (order[a.tier] ?? 3) - (order[b.tier] ?? 3) ||
        a.batteryLevel - b.batteryLevel,
    );
  }

  _updateCleaningQueue(vehicles) {
    this.cleaningQueue = vehicles
      .filter((v) => v.status === STATUS.CLEANING)
      .map((v) => ({
        vehicleId: v.id,
        brand: v.brand,
        model: v.model,
        cleaningScore: v.cleaning_score,
        dispatchedAt: v.cleaning_dispatch_at || Date.now(),
      }));
  }

  _calcSystemLoad(vehicles) {
    if (!vehicles.length) return 0;
    return (
      vehicles.filter(
        (v) => v.status === STATUS.ACTIVE || v.status === STATUS.ALERT,
      ).length / vehicles.length
    );
  }

  _calcHealthScore(vehicles, alerts) {
    if (!vehicles.length) return 100;
    const avgBattery =
      vehicles.reduce((s, v) => s + v.battery_level, 0) / vehicles.length;
    const avgTemp =
      vehicles.reduce((s, v) => s + v.temperature, 0) / vehicles.length;
    const criticals = alerts.filter((a) => a.severity === "CRITICAL").length;
    const highs = alerts.filter((a) => a.severity === "HIGH").length;
    const penalty = Math.min(30, criticals * 5 + highs * 2);
    return Math.max(
      0,
      Math.round(
        (avgBattery / 100) * 40 +
          Math.max(0, 30 - Math.max(0, (avgTemp - 30) * 1.5)) +
          (30 - penalty),
      ),
    );
  }

  _recordHistory(vehicles, healthScore, alerts) {
    const active = vehicles.filter((v) => v.status === STATUS.ACTIVE);
    this.healthHistory.push({
      score: healthScore,
      avgBattery: parseFloat(
        (
          vehicles.reduce((s, v) => s + v.battery_level, 0) / vehicles.length ||
          0
        ).toFixed(1),
      ),
      avgSpeed: parseFloat(
        (
          active.reduce((s, v) => s + v.speed, 0) / (active.length || 1)
        ).toFixed(1),
      ),
      avgTemp: parseFloat(
        (
          vehicles.reduce((s, v) => s + v.temperature, 0) / vehicles.length || 0
        ).toFixed(1),
      ),
      alertCount: alerts.length,
      charging: vehicles.filter((v) => v.status === STATUS.CHARGING).length,
      cleaning: vehicles.filter((v) => v.status === STATUS.CLEANING).length,
    });
    if (this.healthHistory.length > HISTORY_TICKS) this.healthHistory.shift();
  }

  _calcDemandSummary(vehicles) {
    return {
      avgDemand: parseFloat(
        (
          vehicles.reduce((s, v) => s + (v.trip_demand || 0), 0) /
          (vehicles.length || 1)
        ).toFixed(1),
      ),
      totalTrips: vehicles.reduce((s, v) => s + (v.trips_completed || 0), 0),
      totalDistanceKm: parseFloat(
        vehicles
          .reduce((s, v) => s + (v.distance_traveled_km || 0), 0)
          .toFixed(1),
      ),
      avgRating: parseFloat(
        (
          vehicles.reduce((s, v) => s + (v.passenger_rating || 0), 0) /
          (vehicles.length || 1)
        ).toFixed(2),
      ),
    };
  }

  _makeAlert(vehicle, type, severity, message) {
    return {
      vehicleId: vehicle.id,
      brand: vehicle.brand,
      model: vehicle.model,
      type,
      severity,
      message,
      battery: vehicle.battery_level,
      temperature: vehicle.temperature,
      speed: vehicle.speed,
      timestamp: Date.now(),
    };
  }
}

module.exports = DecisionEngine;
