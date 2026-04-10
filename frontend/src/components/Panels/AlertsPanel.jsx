/**
 * 🚀 Alerts Panel (ERROR-FREE VERSION)
 */

import React from "react";

const SEVERITY_CONFIG = {
  CRITICAL: {
    color: "#ef4444",
    bg: "bg-red-950/40",
    border: "border-red-800/50",
    icon: "🚨",
  },
  HIGH: {
    color: "#f97316",
    bg: "bg-orange-950/40",
    border: "border-orange-800/50",
    icon: "⚠️",
  },
  MEDIUM: {
    color: "#f59e0b",
    bg: "bg-amber-950/40",
    border: "border-amber-800/50",
    icon: "⚡",
  },
  LOW: {
    color: "#6b7280",
    bg: "bg-gray-900/40",
    border: "border-gray-700/50",
    icon: "ℹ️",
  },
};

// ✅ Safe time calculation
const getTimeAgo = (timestamp) => {
  if (!timestamp || isNaN(timestamp)) return "0s";
  const diff = Date.now() - Number(timestamp);
  return diff < 0 ? "0s" : `${Math.floor(diff / 1000)}s`;
};

function AlertCard({ alert, onVehicleSelect }) {
  const cfg = SEVERITY_CONFIG[alert?.severity] || SEVERITY_CONFIG.LOW;
  const timeAgo = getTimeAgo(alert?.timestamp);

  return (
    <div
      className={`${cfg.bg} border ${cfg.border} rounded-lg p-3 mb-2 cursor-pointer hover:opacity-90 transition-opacity`}
      onClick={() => onVehicleSelect?.(alert?.vehicleId)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span>{cfg.icon}</span>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {alert?.vehicleId || "Unknown"}
              </span>

              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
                style={{ background: `${cfg.color}22`, color: cfg.color }}
              >
                {alert?.severity || "LOW"}
              </span>
            </div>

            <div className="text-[11px] text-fleet-muted mt-0.5">
              {alert?.type?.replace(/_/g, " ") || "Unknown"}
            </div>
          </div>
        </div>

        <span className="text-[10px] text-fleet-muted">{timeAgo} ago</span>
      </div>

      <p className="text-xs text-gray-300 mt-1.5 pl-5">
        {alert?.message || "No message"}
      </p>

      <div className="flex gap-3 mt-1.5 pl-5 text-[10px] text-fleet-muted">
        <span>
          🔋{" "}
          {typeof alert?.battery === "number"
            ? alert.battery.toFixed(1)
            : "0.0"}
          %
        </span>

        <span>
          🌡 {typeof alert?.temperature === "number" ? alert.temperature : "--"}
          °C
        </span>

        {typeof alert?.speed === "number" && (
          <span>🚗 {alert.speed.toFixed(0)} km/h</span>
        )}
      </div>
    </div>
  );
}

export default function AlertsPanel({ alerts = [], onVehicleSelect }) {
  const sorted = [...alerts].sort((a, b) => {
    const order = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    return (order[a?.severity] ?? 4) - (order[b?.severity] ?? 4);
  });

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-fleet-border">
        <h3 className="text-xs font-bold text-white uppercase">
          Active Alerts
        </h3>

        <div
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            sorted.length > 0
              ? "bg-red-900/50 text-red-400 animate-pulse"
              : "bg-emerald-900/50 text-emerald-400"
          }`}
        >
          {sorted.length}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-fleet-muted">
            <span className="text-3xl mb-2 opacity-30">✓</span>
            <p className="text-xs">No active alerts</p>
          </div>
        ) : (
          sorted.map((alert, index) => (
            <AlertCard
              key={`${alert?.vehicleId || "v"}-${alert?.type || "t"}-${
                alert?.timestamp || index
              }`} // ✅ FIXED HERE (NO Math.random)
              alert={alert}
              onVehicleSelect={onVehicleSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}
