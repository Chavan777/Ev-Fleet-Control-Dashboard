/**
 * Header — Top bar: brand, live status counts, health, connection
 */
import React from "react";

const STATUS_COLORS = {
  ACTIVE: "text-emerald-400",
  IDLE: "text-gray-400",
  CHARGING: "text-cyan-400",
  ALERT: "text-red-400",
  MANUAL: "text-purple-400",
  CLEANING: "text-orange-400",
};

function HealthBar({ score }) {
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-fleet-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <span className="text-xs font-bold" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

export default function Header({ systemState, connected, statusCounts }) {
  return (
    <header className="h-12 bg-fleet-surface border-b border-fleet-border flex items-center justify-between px-4 shrink-0 z-10">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-sm font-bold">
          ⚡
        </div>
        <div>
          <h1 className="text-xs font-bold text-white tracking-widest uppercase leading-none">
            EV Fleet Control
          </h1>
          <p className="text-[9px] text-fleet-muted">
            Bengaluru · India · Autonomous
          </p>
        </div>
      </div>

      {/* Status pills */}
      <div className="hidden md:flex items-center gap-3">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="flex items-center gap-1">
            <span
              className={`text-[9px] font-bold uppercase ${STATUS_COLORS[status] || "text-gray-400"}`}
            >
              {status}
            </span>
            <span className="text-white text-[10px] font-mono font-bold bg-fleet-card px-1.5 py-0.5 rounded">
              {count}
            </span>
          </div>
        ))}
      </div>

      {/* Metrics */}
      <div className="flex items-center gap-5">
        {systemState && (
          <>
            <div className="hidden lg:block text-center">
              <div className="text-[9px] text-fleet-muted uppercase mb-0.5">
                Fleet Health
              </div>
              <HealthBar score={systemState.healthScore} />
            </div>
            <div className="hidden lg:block text-center">
              <div className="text-[9px] text-fleet-muted uppercase mb-0.5">
                Load
              </div>
              <div className="text-xs font-bold text-white">
                {systemState.systemLoad}%
              </div>
            </div>
            <div className="hidden lg:block text-center">
              <div className="text-[9px] text-fleet-muted uppercase mb-0.5">
                Alerts
              </div>
              <div
                className={`text-xs font-bold ${systemState.alerts.length > 0 ? "text-red-400 animate-pulse" : "text-emerald-400"}`}
              >
                {systemState.alerts.length}
              </div>
            </div>
          </>
        )}
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`}
          />
          <span className="text-[9px] text-fleet-muted font-bold">
            {connected ? "LIVE" : "OFFLINE"}
          </span>
        </div>
      </div>
    </header>
  );
}
