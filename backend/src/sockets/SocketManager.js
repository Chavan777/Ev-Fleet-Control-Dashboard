/**
 * 🚀 SOCKET MANAGER — Real-time orchestration + WebRTC signaling
 * Handles fleet updates, operator commands, and sub-second takeover protocol
 */
const { Server } = require("socket.io");
const VehicleSimulator = require("../simulator/VehicleSimulator");
const DecisionEngine = require("../decision/DecisionEngine");
const { TICK_INTERVAL_MS } = require("../config/constants");

class SocketManager {
  constructor(httpServer) {
    this.io = new Server(httpServer, {
      cors: { origin: "*", methods: ["GET", "POST"] },
      // Sub-second latency settings
      pingTimeout: 5000,
      pingInterval: 2000,
      transports: ["websocket"],
    });
    this.simulator = new VehicleSimulator();
    this.engine = new DecisionEngine();
    this.tickTimer = null;
    this.clientCount = 0;
    this.stats = { totalTicks: 0, avgTickMs: 0 };
    // Track active takeover sessions: vehicleId -> { operatorId, startedAt }
    this.takeoverSessions = new Map();
    this._setupConnectionHandlers();
  }

  _setupConnectionHandlers() {
    this.io.on("connection", (socket) => {
      this.clientCount++;
      console.log(
        `[Socket] ✅ Connected: ${socket.id} | Total clients: ${this.clientCount}`,
      );

      // Send immediate snapshot on connect
      const snapshot = this.simulator.getFleetSnapshot();
      const { vehicles, systemState } = this.engine.process(snapshot);
      socket.emit("fleet:update", { vehicles, systemState });

      // ── Operator Commands ──────────────────────────────
      socket.on("vehicle:command", ({ vehicleId, command }) => {
        console.log(`[CMD] ${command} → ${vehicleId}`);
        this._handleVehicleCommand(vehicleId, command, socket.id);
      });

      socket.on("vehicle:force_charge", ({ vehicleId }) => {
        this.simulator.applyDecision(vehicleId, {
          status: "CHARGING",
          alert_active: false,
        });
        console.log(`[CMD] Force charge → ${vehicleId}`);
      });

      socket.on("vehicle:force_clean", ({ vehicleId }) => {
        this.simulator.applyDecision(vehicleId, {
          status: "CLEANING",
          cleaning_dispatch_at: Date.now(),
        });
        console.log(`[CMD] Force clean → ${vehicleId}`);
      });

      // ── Sub-second Takeover Protocol ──────────────────
      // Step 1: Operator requests takeover
      socket.on("takeover:request", ({ vehicleId }) => {
        const existing = this.takeoverSessions.get(vehicleId);
        if (existing) {
          socket.emit("takeover:rejected", {
            vehicleId,
            reason: "Already under takeover by another operator",
          });
          return;
        }
        const sessionId = `TKO-${vehicleId}-${Date.now()}`;
        const startedAt = Date.now();
        this.takeoverSessions.set(vehicleId, {
          operatorId: socket.id,
          sessionId,
          startedAt,
        });
        this.simulator.applyDecision(vehicleId, {
          status: "MANUAL",
          teleoperation_reason: `Remote takeover by operator ${socket.id.slice(0, 6)}`,
          takeover_active: true,
          takeover_operator: socket.id.slice(0, 8),
          webrtc_session_id: sessionId,
        });
        socket.emit("takeover:granted", { vehicleId, sessionId, startedAt });
        // Broadcast to all that this vehicle is taken over
        this.io.emit("takeover:status", {
          vehicleId,
          active: true,
          operatorId: socket.id.slice(0, 8),
        });
        console.log(
          `[Takeover] ✅ Session ${sessionId} started for ${vehicleId}`,
        );
      });

      // Step 2: WebRTC SDP offer from operator
      socket.on("webrtc:offer", ({ vehicleId, sdp }) => {
        const session = this.takeoverSessions.get(vehicleId);
        if (!session || session.operatorId !== socket.id) return;
        // Simulate vehicle-side answer (in real system this would come from vehicle edge device)
        const latency = Math.floor(Math.random() * 40) + 20; // 20-60ms simulated
        setTimeout(() => {
          socket.emit("webrtc:answer", {
            vehicleId,
            sdp: `SIMULATED_ANSWER_${vehicleId}_${Date.now()}`,
            latencyMs: latency,
          });
          this.simulator.applyDecision(vehicleId, {
            takeover_latency_ms: latency,
          });
          console.log(
            `[WebRTC] 📡 Answer sent for ${vehicleId} | Latency: ${latency}ms`,
          );
        }, latency);
      });

      // Step 3: ICE candidate exchange
      socket.on("webrtc:ice", ({ vehicleId, candidate }) => {
        socket.emit("webrtc:ice_ack", { vehicleId, status: "received" });
      });

      // Step 4: Operator releases takeover
      socket.on("takeover:release", ({ vehicleId }) => {
        this._releaseTakeover(vehicleId, socket);
      });

      // ── Vehicle inspect (full data) ────────────────────
      socket.on("vehicle:inspect", ({ vehicleId }) => {
        const v = this.simulator.getVehicle(vehicleId);
        if (v) socket.emit("vehicle:detail", v);
      });

      socket.on("disconnect", (reason) => {
        this.clientCount--;
        console.log(
          `[Socket] ❌ Disconnected: ${socket.id} | Reason: ${reason} | Remaining: ${this.clientCount}`,
        );
        // Release any takeover sessions held by this operator
        for (const [vehicleId, session] of this.takeoverSessions) {
          if (session.operatorId === socket.id)
            this._releaseTakeover(vehicleId, socket);
        }
      });
    });
  }

  _releaseTakeover(vehicleId, socket) {
    if (!this.takeoverSessions.has(vehicleId)) return;
    this.takeoverSessions.delete(vehicleId);
    this.simulator.applyDecision(vehicleId, {
      status: "ACTIVE",
      teleoperation_reason: null,
      takeover_active: false,
      takeover_operator: null,
      webrtc_session_id: null,
      takeover_latency_ms: null,
      alert_active: false,
    });
    this.io.emit("takeover:status", { vehicleId, active: false });
    console.log(`[Takeover] 🔓 Released for ${vehicleId}`);
  }

  _handleVehicleCommand(vehicleId, command, operatorId) {
    switch (command) {
      case "RESUME":
        this.simulator.applyDecision(vehicleId, {
          status: "ACTIVE",
          teleoperation_reason: null,
          alert_active: false,
        });
        break;
      case "IDLE":
        this.simulator.applyDecision(vehicleId, { status: "IDLE", speed: 0 });
        break;
      case "MANUAL":
        this.simulator.applyDecision(vehicleId, {
          status: "MANUAL",
          teleoperation_reason: `Operator override by ${operatorId.slice(0, 6)}`,
        });
        break;
      case "EMERGENCY_STOP":
        this.simulator.applyDecision(vehicleId, {
          status: "IDLE",
          speed: 0,
          alert_active: true,
        });
        break;
      default:
        console.warn(`[CMD] Unknown: ${command}`);
    }
  }

  start() {
    console.log(`[Simulator] 🚀 Tick loop every ${TICK_INTERVAL_MS}ms`);
    this.tickTimer = setInterval(() => {
      const t0 = Date.now();
      try {
        const rawVehicles = this.simulator.tick();
        const { vehicles, systemState } = this.engine.process(rawVehicles);
        for (const v of vehicles) {
          this.simulator.applyDecision(v.id, {
            status: v.status,
            alert_active: v.alert_active,
            assigned_station: v.assigned_station,
            teleoperation_reason: v.teleoperation_reason,
            predictive_range_km: v.predictive_range_km,
            routing_cost: v.routing_cost,
            priority: v.priority,
          });
        }
        if (this.clientCount > 0)
          this.io.emit("fleet:update", { vehicles, systemState });
        this.stats.totalTicks++;
        const tickMs = Date.now() - t0;
        this.stats.avgTickMs = parseFloat(
          (this.stats.avgTickMs * 0.9 + tickMs * 0.1).toFixed(2),
        );
        if (this.stats.totalTicks % 30 === 0) {
          console.log(
            `[Tick #${this.stats.totalTicks}] Clients:${this.clientCount} Health:${systemState.healthScore} Alerts:${systemState.alerts.length} AvgTick:${this.stats.avgTickMs}ms`,
          );
        }
      } catch (err) {
        console.error("[Tick Error]", err);
      }
    }, TICK_INTERVAL_MS);
  }

  stop() {
    if (this.tickTimer) clearInterval(this.tickTimer);
  }
}

module.exports = SocketManager;
