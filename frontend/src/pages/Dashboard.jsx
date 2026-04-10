/**
 * 🚀 DASHBOARD — Master layout
 * Wires: map + left panel + right panel + vehicle showcase modal
 */
import React, { useState } from "react";
import { useFleetData } from "../hooks/useFleetData";
import Header from "../components/Layout/Header";
import FleetMap from "../components/Map/FleetMap";
import VehicleDetailsPanel from "../components/Panels/VehicleDetailsPanel";
import AlertsPanel from "../components/Panels/AlertsPanel";
import ChargingQueuePanel from "../components/Panels/ChargingQueuePanel";
import AnalyticsDashboard from "../components/Analytics/AnalyticsDashboard";
import VehicleShowcaseModal from "../components/Vehicle/Vehicleshowcasemodal";

const TABS = ["ALERTS", "CHARGING", "ANALYTICS"];

export default function Dashboard() {
  const {
    vehicles,
    systemState,
    selectedVehicle,
    selectVehicle,
    closeModal,
    showModal,
    connected,
    lastUpdate,
    sendCommand,
    forceCharge,
    forceClean,
    requestTakeover,
    releaseTakeover,
    statusCounts,
  } = useFleetData();

  const [activeTab, setActiveTab] = useState("ALERTS");

  const alertCount = systemState?.alerts?.length ?? 0;
  const queueCount = systemState?.chargingQueue?.length ?? 0;
  const cleanCount = systemState?.cleaningQueue?.length ?? 0;

  return (
    <div className="flex flex-col h-screen bg-fleet-bg overflow-hidden">
      <Header
        systemState={systemState}
        connected={connected}
        statusCounts={statusCounts}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT — mini vehicle panel */}
        <aside className="w-56 shrink-0 border-r border-fleet-border bg-fleet-surface flex flex-col overflow-hidden">
          <VehicleDetailsPanel
            vehicle={selectedVehicle}
            onOpenModal={() => selectVehicle(selectedVehicle?.id)}
          />
        </aside>

        {/* CENTER — Indian map */}
        <main className="flex-1 relative overflow-hidden">
          <FleetMap
            vehicles={vehicles}
            selectedVehicle={selectedVehicle}
            onVehicleSelect={selectVehicle}
          />
        </main>

        {/* RIGHT — tabbed panels */}
        <aside className="w-72 shrink-0 border-l border-fleet-border bg-fleet-surface flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-fleet-border shrink-0">
            {TABS.map((tab) => {
              const badge =
                tab === "ALERTS"
                  ? alertCount
                  : tab === "CHARGING"
                    ? queueCount + cleanCount
                    : null;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors relative
                    ${
                      activeTab === tab
                        ? "text-fleet-accent border-b-2 border-fleet-accent bg-blue-950/20"
                        : "text-fleet-muted hover:text-white"
                    }`}
                >
                  {tab}
                  {badge !== null && badge > 0 && (
                    <span
                      className={`absolute top-1 right-1 text-[8px] font-bold px-1 rounded-full
                      ${tab === "ALERTS" ? "bg-red-500 text-white" : "bg-cyan-600 text-white"}`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-hidden">
            {activeTab === "ALERTS" && (
              <AlertsPanel
                alerts={systemState?.alerts ?? []}
                onVehicleSelect={selectVehicle}
              />
            )}
            {activeTab === "CHARGING" && (
              <ChargingQueuePanel
                queue={systemState?.chargingQueue ?? []}
                stations={systemState?.stations ?? []}
                cleaningQueue={systemState?.cleaningQueue ?? []}
                onVehicleSelect={selectVehicle}
              />
            )}
            {activeTab === "ANALYTICS" && (
              <AnalyticsDashboard
                vehicles={vehicles}
                systemState={systemState}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Bottom status bar */}
      <div className="h-5 bg-fleet-surface border-t border-fleet-border flex items-center px-4 gap-6 shrink-0">
        <span className="text-[9px] text-fleet-muted">
          TICK #{systemState?.tickCount ?? 0}
        </span>
        <span className="text-[9px] text-fleet-muted">
          {systemState ? `LOAD ${systemState.systemLoad}%` : ""}
        </span>
        <span className="text-[9px] text-fleet-muted">
          {vehicles.length > 0 ? `${vehicles.length} VEHICLES · BENGALURU` : ""}
        </span>
        {systemState?.demandSummary && (
          <span className="text-[9px] text-fleet-muted">
            TRIPS {systemState.demandSummary.totalTrips} · ⭐
            {systemState.demandSummary.avgRating}
          </span>
        )}
        <span className="text-[9px] text-fleet-muted ml-auto">
          {lastUpdate
            ? `UPDATED ${new Date(lastUpdate).toLocaleTimeString()}`
            : "AWAITING DATA..."}
        </span>
      </div>

      {/* Vehicle Showcase Modal */}
      {selectedVehicle && (
        <VehicleShowcaseModal
          vehicle={selectedVehicle}
          onClose={closeModal}
          onCommand={sendCommand}
          onForceCharge={forceCharge}
          onForceClean={forceClean}
          onTakeover={requestTakeover}
          onRelease={releaseTakeover}
        />
      )}
    </div>
  );
}
