/**
 * 🚀 Fleet Map - Clean & Error-Free Version
 */

import React, { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Tooltip,
  Marker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon issue (VERY IMPORTANT)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Map center (Bangalore)
const MAP_CENTER = [12.9716, 77.5946];

// Status colors
const STATUS_COLORS = {
  ACTIVE: "#10b981",
  IDLE: "#6b7280",
  CHARGING: "#06b6d4",
  ALERT: "#ef4444",
  MANUAL: "#a855f7",
  CLEANING: "#f97316",
};

// Charging stations
const CHARGING_STATIONS = [
  { id: "CS-001", name: "MG Road Hub", lat: 12.9756, lng: 77.6093 },
  { id: "CS-002", name: "Koramangala Depot", lat: 12.9352, lng: 77.6245 },
];

// Custom icon
const stationIcon = L.divIcon({
  html: `<div style="width:20px;height:20px;background:#0a1628;border:2px solid #3b82f6;border-radius:5px;display:flex;align-items:center;justify-content:center;">⚡</div>`,
  className: "",
  iconSize: [20, 20],
});

// Smooth zoom to selected vehicle
function MapController({ selectedVehicle }) {
  const map = useMap();

  useEffect(() => {
    if (
      selectedVehicle &&
      typeof selectedVehicle.latitude === "number" &&
      typeof selectedVehicle.longitude === "number"
    ) {
      map.setView([selectedVehicle.latitude, selectedVehicle.longitude], 15);
    }
  }, [selectedVehicle, map]);

  return null;
}

export default function FleetMap({
  vehicles = [],
  selectedVehicle = null,
  onVehicleSelect = () => {},
}) {
  // Memoized markers (performance optimized)
  const markers = useMemo(() => {
    return vehicles.map((vehicle) => {
      const lat = Number(vehicle.latitude);
      const lng = Number(vehicle.longitude);

      // Skip invalid data
      if (isNaN(lat) || isNaN(lng)) return null;

      const color = STATUS_COLORS[vehicle.status] || "#6b7280";
      const isSelected = selectedVehicle?.id === vehicle.id;

      return (
        <CircleMarker
          key={vehicle.id}
          center={[lat, lng]}
          radius={isSelected ? 10 : 6}
          pathOptions={{
            fillColor: color,
            color: color,
            fillOpacity: 0.9,
            weight: isSelected ? 3 : 1,
          }}
          eventHandlers={{
            click: () => onVehicleSelect(vehicle.id),
          }}
        >
          <Tooltip>
            <div>
              <b>{vehicle.id}</b>
              <div>🔋 {(vehicle.battery_level ?? 0).toFixed(0)}%</div>
              <div>🚗 {(vehicle.speed ?? 0).toFixed(0)} km/h</div>
              <div>{vehicle.status}</div>
            </div>
          </Tooltip>
        </CircleMarker>
      );
    });
  }, [vehicles, selectedVehicle, onVehicleSelect]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <MapContainer
        center={MAP_CENTER}
        zoom={12}
        style={{ width: "100%", height: "100%" }}
        preferCanvas={true}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <MapController selectedVehicle={selectedVehicle} />

        {/* Charging Stations */}
        {CHARGING_STATIONS.map((s) => (
          <Marker key={s.id} position={[s.lat, s.lng]} icon={stationIcon}>
            <Tooltip>{s.name}</Tooltip>
          </Marker>
        ))}

        {/* Vehicles */}
        {markers}
      </MapContainer>
    </div>
  );
}
