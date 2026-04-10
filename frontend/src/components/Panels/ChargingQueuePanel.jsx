/**
 * 🚀 Charging Queue Panel (FINAL FIXED VERSION)
 */

import React from "react";

const TIER_CONFIG = {
  IMMEDIATE: { color: "#ef4444", label: "Immediate", bg: "bg-red-950/30" },
  CONDITIONAL: {
    color: "#f59e0b",
    label: "Conditional",
    bg: "bg-amber-950/30",
  },
  DEFERRED: { color: "#6b7280", label: "Deferred", bg: "bg-gray-900/30" },
};

// ✅ Safe wait time
const getWaitTime = (timestamp) => {
  if (!timestamp || isNaN(timestamp)) return 0;
  const diff = Date.now() - Number(timestamp);
  return diff < 0 ? 0 : Math.floor(diff / 1000);
};

function QueueItem({ entry, position, onVehicleSelect, onForceCharge }) {
  const cfg = TIER_CONFIG[entry?.tier] || TIER_CONFIG.DEFERRED;

  const waitTime = getWaitTime(entry?.timestamp);

  return (
    <div
      className={`${cfg.bg} border border-fleet-border rounded-lg p-2.5 mb-2 hover:opacity-90 transition-opacity`}
      onClick={() => onVehicleSelect?.(entry?.vehicleId)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{
              background: `${cfg.color}22`,
              color: cfg.color,
              border: `1px solid ${cfg.color}44`,
            }}
          >
            {position}
          </div>

          <div>
            <div className="text-xs font-bold text-white">
              {entry?.vehicleId || "Unknown"}
            </div>
            <div className="text-[10px]" style={{ color: cfg.color }}>
              {cfg.label}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs font-bold" style={{ color: cfg.color }}>
            {typeof entry?.batteryLevel === "number"
              ? entry.batteryLevel.toFixed(1)
              : "0.0"}
            %
          </div>

          <div className="text-[10px] text-fleet-muted">{waitTime}s</div>
        </div>
      </div>

      {/* Battery bar */}
      <div className="mt-1.5 w-full h-1 bg-fleet-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${entry?.batteryLevel || 0}%`,
            background: cfg.color,
          }}
        />
      </div>

      {/* ✅ OPTIONAL BUTTON (SAFE USE OF onForceCharge) */}
      {typeof onForceCharge === "function" && (
        <button
          onClick={(e) => {
            e.stopPropagation(); // prevent parent click
            onForceCharge(entry?.vehicleId);
          }}
          className="mt-2 text-[10px] px-2 py-1 bg-blue-900/40 text-blue-300 rounded hover:bg-blue-800/50"
        >
          ⚡ Force Charge
        </button>
      )}

      {entry?.station && (
        <div className="text-[10px] text-fleet-muted mt-1">
          📍 {entry.station}
        </div>
      )}
    </div>
  );
}

function StationCard({ station }) {
  const capacity = station?.capacity || 0;
  const occupied = station?.occupied || 0;

  const pct = capacity > 0 ? (occupied / capacity) * 100 : 0;

  const color = pct > 80 ? "#ef4444" : pct > 50 ? "#f59e0b" : "#10b981";

  return (
    <div className="bg-fleet-surface border border-fleet-border rounded-lg p-2.5 mb-2">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[11px] font-bold text-white truncate">
          {station?.name || "Station"}
        </span>

        <span className="text-[10px] font-mono" style={{ color }}>
          {occupied}/{capacity}
        </span>
      </div>

      <div className="w-full h-1.5 bg-fleet-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default function ChargingQueuePanel({
  queue = [],
  stations = [],
  onVehicleSelect,
  onForceCharge,
}) {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-fleet-border">
        <h3 className="text-xs font-bold text-white uppercase">
          Charging Queue
        </h3>

        <div className="text-xs font-bold text-cyan-400 px-2 py-0.5 rounded-full bg-cyan-900/30">
          {queue.length}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 min-h-0">
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-fleet-muted">
            <span className="text-3xl mb-2 opacity-30">🔋</span>
            <p className="text-xs">Queue is empty</p>
          </div>
        ) : (
          queue.map((entry, i) => (
            <QueueItem
              key={`${entry?.vehicleId || "v"}-${i}`}
              entry={entry}
              position={i + 1}
              onVehicleSelect={onVehicleSelect}
              onForceCharge={onForceCharge}
            />
          ))
        )}
      </div>

      <div className="border-t border-fleet-border">
        <div className="px-3 py-2">
          <h3 className="text-xs font-bold text-white uppercase">
            Charging Stations
          </h3>
        </div>

        <div className="px-3 pb-3 overflow-y-auto max-h-48">
          {stations.map((station, i) => (
            <StationCard key={station?.id || i} station={station} />
          ))}
        </div>
      </div>
    </div>
  );
}
