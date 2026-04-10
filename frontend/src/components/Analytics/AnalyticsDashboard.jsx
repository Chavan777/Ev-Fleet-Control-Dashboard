import React, { useMemo } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const STATUS_COLORS = {
  ACTIVE: "#10b981",
  IDLE: "#6b7280",
  CHARGING: "#06b6d4",
  ALERT: "#ef4444",
  MANUAL: "#a855f7",
  CLEANING: "#f97316",
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-fleet-card border border-fleet-border rounded-lg p-2 text-[10px] font-mono shadow-xl">
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}:{" "}
          <strong>
            {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
          </strong>
        </div>
      ))}
    </div>
  );
};

function ChartCard({ title, children }) {
  return (
    <div className="bg-fleet-card border border-fleet-border rounded-lg p-3">
      <div className="text-[9px] font-bold text-fleet-muted uppercase tracking-widest mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

export default function AnalyticsDashboard({ vehicles, systemState }) {
  const statusData = useMemo(() => {
    const counts = {};
    vehicles.forEach((v) => {
      counts[v.status] = (counts[v.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [vehicles]);

  const batteryDist = useMemo(() => {
    const b = [
      { range: "0-20%", count: 0, color: "#ef4444" },
      { range: "20-40%", count: 0, color: "#f59e0b" },
      { range: "40-60%", count: 0, color: "#eab308" },
      { range: "60-80%", count: 0, color: "#84cc16" },
      { range: "80-100%", count: 0, color: "#10b981" },
    ];
    vehicles.forEach((v) => {
      b[Math.min(4, Math.floor(v.battery_level / 20))].count++;
    });
    return b;
  }, [vehicles]);

  const historyData = useMemo(() => {
    if (!systemState?.healthHistory) return [];
    return systemState.healthHistory.map((h, i) => ({
      tick: i,
      health: h.score,
      battery: h.avgBattery,
      speed: h.avgSpeed,
      temp: h.avgTemp,
      alerts: h.alertCount,
      charging: h.charging,
      cleaning: h.cleaning,
    }));
  }, [systemState]);

  const activeV = vehicles.filter((v) => v.status === "ACTIVE");
  const avgBattery = vehicles.length
    ? (
        vehicles.reduce((s, v) => s + v.battery_level, 0) / vehicles.length
      ).toFixed(1)
    : 0;
  const avgSpeed = activeV.length
    ? (activeV.reduce((s, v) => s + v.speed, 0) / activeV.length).toFixed(1)
    : 0;
  const avgTemp = vehicles.length
    ? (
        vehicles.reduce((s, v) => s + v.temperature, 0) / vehicles.length
      ).toFixed(1)
    : 0;
  const avgRange = vehicles.length
    ? (
        vehicles.reduce((s, v) => s + v.predictive_range_km, 0) /
        vehicles.length
      ).toFixed(0)
    : 0;

  return (
    <div className="h-full overflow-y-auto p-2.5 space-y-2.5">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "Avg Battery", value: `${avgBattery}%`, color: "#10b981" },
          { label: "Avg Speed", value: `${avgSpeed} km/h`, color: "#3b82f6" },
          {
            label: "Avg Temp",
            value: `${avgTemp}°C`,
            color: Number(avgTemp) > 40 ? "#ef4444" : "#f59e0b",
          },
          { label: "Avg Range", value: `${avgRange} km`, color: "#06b6d4" },
        ].map((k) => (
          <div
            key={k.label}
            className="bg-fleet-card border border-fleet-border rounded-lg p-2 text-center"
          >
            <div className="text-[9px] text-fleet-muted uppercase">
              {k.label}
            </div>
            <div
              className="text-sm font-bold mt-0.5"
              style={{ color: k.color }}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Demand summary */}
      {systemState?.demandSummary && (
        <div className="bg-fleet-card border border-fleet-border rounded-lg p-2.5">
          <div className="text-[9px] font-bold text-fleet-muted uppercase tracking-widest mb-2">
            Fleet Demand
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[9px] text-fleet-muted">Avg Demand</div>
              <div className="text-sm font-bold text-yellow-400">
                {systemState.demandSummary.avgDemand}%
              </div>
            </div>
            <div>
              <div className="text-[9px] text-fleet-muted">Total Trips</div>
              <div className="text-sm font-bold text-white">
                {systemState.demandSummary.totalTrips}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-fleet-muted">Avg Rating</div>
              <div className="text-sm font-bold text-yellow-400">
                ⭐{systemState.demandSummary.avgRating}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <ChartCard title="Fleet Health">
          <ResponsiveContainer width="100%" height={100}>
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="hGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
              <XAxis dataKey="tick" hide />
              <YAxis domain={[0, 100]} hide />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="health"
                stroke="#10b981"
                fill="url(#hGrad)"
                strokeWidth={2}
                name="Health"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status Mix">
          <ResponsiveContainer width="100%" height={100}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={38}
                innerRadius={20}
              >
                {statusData.map((e) => (
                  <Cell
                    key={e.name}
                    fill={STATUS_COLORS[e.name] || "#6b7280"}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconSize={6}
                wrapperStyle={{ fontSize: "8px", color: "#64748b" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Battery Distribution">
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={batteryDist} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
            <XAxis dataKey="range" tick={{ fontSize: 7, fill: "#64748b" }} />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[3, 3, 0, 0]} name="Vehicles">
              {batteryDist.map((e, i) => (
                <Cell key={i} fill={e.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Battery · Speed · Alerts">
        <ResponsiveContainer width="100%" height={90}>
          <LineChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
            <XAxis dataKey="tick" hide />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="battery"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Battery %"
            />
            <Line
              type="monotone"
              dataKey="speed"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Speed km/h"
            />
            <Line
              type="monotone"
              dataKey="alerts"
              stroke="#ef4444"
              strokeWidth={1.5}
              dot={false}
              name="Alerts"
              strokeDasharray="4 2"
            />
            <Line
              type="monotone"
              dataKey="cleaning"
              stroke="#f97316"
              strokeWidth={1.5}
              dot={false}
              name="Cleaning"
              strokeDasharray="2 2"
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fleet Temperature">
        <ResponsiveContainer width="100%" height={70}>
          <AreaChart data={historyData}>
            <defs>
              <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
            <XAxis dataKey="tick" hide />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#f59e0b"
              fill="url(#tGrad)"
              strokeWidth={2}
              name="Avg Temp °C"
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
