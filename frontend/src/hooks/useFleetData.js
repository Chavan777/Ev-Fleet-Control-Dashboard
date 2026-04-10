import { useState, useEffect, useCallback } from "react";
import { socketService } from "../services/socketService";

export function useFleetData() {
  const [vehicles, setVehicles] = useState([]);
  const [systemState, setSystemState] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    const socket = socketService.connect();

    if (!socket) {
      console.error("❌ Socket failed");
      return;
    }

    // ✅ SAFE HANDLERS
    socket.on("connect", () => {
      console.log("✅ Connected");
      setConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected");
      setConnected(false);
    });

    socket.on("fleet:update", (data) => {
      if (!data) return;

      setVehicles(data.vehicles || []);
      setSystemState(data.systemState || null);
      setLastUpdate(Date.now());
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("fleet:update");
    };
  }, []);

  const selectVehicle = useCallback((id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  const sendCommand = useCallback((vehicleId, command) => {
    socketService.emit("vehicle:command", { vehicleId, command });
  }, []);

  const forceCharge = useCallback((vehicleId) => {
    socketService.emit("vehicle:force_charge", { vehicleId });
  }, []);

  const selectedVehicle = vehicles.find((v) => v?.id === selectedId) || null;

  const statusCounts = vehicles.reduce((acc, v) => {
    if (!v?.status) return acc;
    acc[v.status] = (acc[v.status] || 0) + 1;
    return acc;
  }, {});

  const priorityCounts = vehicles.reduce((acc, v) => {
    if (!v?.priority) return acc;
    acc[v.priority] = (acc[v.priority] || 0) + 1;
    return acc;
  }, {});

  return {
    vehicles,
    systemState,
    selectedVehicle,
    selectedId,
    selectVehicle,
    connected,
    lastUpdate,
    sendCommand,
    forceCharge,
    statusCounts,
    priorityCounts,
  };
}
