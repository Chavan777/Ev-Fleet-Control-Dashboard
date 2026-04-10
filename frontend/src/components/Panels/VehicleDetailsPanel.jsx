/**
 * Left sidebar — shows mini vehicle card when selected, prompts to click if not
 */
import React from "react";

const STATUS_CONFIG = {
  ACTIVE: { color: "#10b981", label: "Active", glow: "glow-green" },
  IDLE: { color: "#6b7280", label: "Idle", glow: "" },
  CHARGING: { color: "#06b6d4", label: "Charging", glow: "glow-blue" },
  ALERT: { color: "#ef4444", label: "Alert", glow: "glow-red" },
  MANUAL: { color: "#a855f7", label: "Manual", glow: "glow-purple" },
  CLEANING: { color: "#f97316", label: "Cleaning", glow: "glow-orange" },
};

function BatteryBar({ level }) {
  const color = level > 40 ? "#10b981" : level > 15 ? "#f59e0b" : "#ef4444";
  return (
    <div>
      <div className="flex justify-between text-[9px] text-fleet-muted mb-1">
        <span>BATTERY</span>
        <span style={{ color }} className="font-bold">
          {level.toFixed(1)}%
        </span>
      </div>
      <div className="w-full h-1.5 bg-fleet-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${level}%`,
            background: color,
            boxShadow: `0 0 4px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

export default function VehicleDetailsPanel({ vehicle, onOpenModal }) {
  if (!vehicle) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-fleet-muted p-4 text-center">
        <div className="text-5xl mb-4 opacity-20">🚗</div>
        <p className="text-[11px] font-bold text-white mb-1">
          No Vehicle Selected
        </p>
        <p className="text-[10px]">
          Click any vehicle dot on the map to view details
        </p>
        <div className="mt-6 text-[9px] text-fleet-muted/60 space-y-1">
          <div>🟢 Green = Active</div>
          <div>🔵 Cyan = Charging</div>
          <div>🔴 Red = Alert</div>
          <div>🟣 Purple = Manual</div>
          <div>🟠 Orange = Cleaning</div>
        </div>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[vehicle.status] || STATUS_CONFIG.IDLE;
  const tempColor =
    vehicle.temperature > 45
      ? "#ef4444"
      : vehicle.temperature > 38
        ? "#f59e0b"
        : "#10b981";

  return (
    <div className="h-full flex flex-col overflow-y-auto p-3 panel-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-base font-bold text-white">{vehicle.id}</div>
          <div className="text-[9px] text-fleet-muted">
            {vehicle.brand} {vehicle.model}
          </div>
          <div className="text-[9px] text-fleet-muted">
            {vehicle.plateNumber}
          </div>
        </div>
        <div
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.glow}`}
          style={{
            background: `${cfg.color}22`,
            color: cfg.color,
            border: `1px solid ${cfg.color}44`,
          }}
        >
          {cfg.label}
        </div>
      </div>

      <BatteryBar level={vehicle.battery_level} />

      <div className="mt-3 space-y-1.5 text-[10px]">
        <div className="flex justify-between py-1 border-b border-fleet-border/40">
          <span className="text-fleet-muted">Speed</span>
          <span className="font-bold text-white">
            {vehicle.speed.toFixed(1)} km/h
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-fleet-border/40">
          <span className="text-fleet-muted">Temp</span>
          <span className="font-bold" style={{ color: tempColor }}>
            {vehicle.temperature}°C
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-fleet-border/40">
          <span className="text-fleet-muted">Range</span>
          <span className="font-bold text-blue-400">
            {vehicle.predictive_range_km} km
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-fleet-border/40">
          <span className="text-fleet-muted">Zone</span>
          <span className="font-bold text-white truncate max-w-[100px]">
            {vehicle.zone}
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-fleet-border/40">
          <span className="text-fleet-muted">Priority</span>
          <span
            className={`font-bold ${
              vehicle.priority === "CRITICAL"
                ? "text-red-400"
                : vehicle.priority === "HIGH"
                  ? "text-orange-400"
                  : vehicle.priority === "MEDIUM"
                    ? "text-yellow-400"
                    : "text-fleet-muted"
            }`}
          >
            {vehicle.priority}
          </span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-fleet-muted">Rating</span>
          <span className="font-bold text-yellow-400">
            ⭐ {vehicle.passenger_rating?.toFixed(1) || "—"}
          </span>
        </div>
      </div>

      {vehicle.assigned_station && (
        <div className="mt-3 bg-cyan-950/30 border border-cyan-800/40 rounded-lg p-2">
          <div className="text-[9px] text-cyan-400 font-bold">
            ⚡ Charging At
          </div>
          <div className="text-[10px] text-cyan-300 font-bold">
            {vehicle.assigned_station}
          </div>
        </div>
      )}

      {vehicle.teleoperation_reason && (
        <div className="mt-2 bg-purple-950/30 border border-purple-800/40 rounded-lg p-2">
          <div className="text-[9px] text-purple-400 font-bold">
            🛰 Teleop Active
          </div>
          <div className="text-[9px] text-purple-300">
            {vehicle.teleoperation_reason}
          </div>
        </div>
      )}

      {/* Open full modal button */}
      <button
        onClick={onOpenModal}
        className="mt-auto w-full py-2.5 mt-4 text-[10px] font-bold rounded-lg bg-blue-900/40 text-blue-400 border border-blue-700/50 hover:bg-blue-800/40 transition-colors"
      >
        🔍 FULL VEHICLE DETAILS
      </button>
    </div>
  );
}
