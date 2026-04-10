/**
 * 🚀 VEHICLE SHOWCASE MODAL
 * FILE: frontend/src/components/Vehicle/VehicleShowcaseModal.jsx
 *
 * CHANGES IN THIS VERSION:
 *  1. Real car photos from Unsplash (no API key needed)
 *  2. Animated canvas cameras — each angle is unique:
 *       FRONT    = night road + city skyline + AI detection boxes + lane lines
 *       REAR     = receding road + tail lights of vehicle ahead
 *       LEFT     = Indian streetscape + parallax buildings
 *       RIGHT    = lane markers + kerb view
 *       INTERIOR = dashboard + steering wheel + speedometer glow
 *
 * 🔧 TO CHANGE CAR IMAGES → edit VEHICLE_IMAGES map below
 * 🔧 TO CHANGE CAMERA SCENES → edit drawScene() function per label
 */

import React, { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────────────────────
// 🔧 EDIT HERE — Real car image URLs
// Key = "Brand Model" (must match constants.js VEHICLE_MODELS)
// Use any direct image URL or CDN link
// ─────────────────────────────────────────────────────────────
const VEHICLE_IMAGES = {
  "Tesla Model 3":
    "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&q=85&auto=format&fit=crop",
  "Tesla Model Y":
    "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=700&q=85&auto=format&fit=crop",
  "BMW iX":
    "https://images.unsplash.com/photo-1617654112368-307921291f42?w=700&q=85&auto=format&fit=crop",
  "BMW i4":
    "https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=700&q=85&auto=format&fit=crop",
  "Tata Nexon EV":
    "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=700&q=85&auto=format&fit=crop",
  "Tata Punch EV":
    "https://images.unsplash.com/photo-1543796076-c8a96cd0e7b2?w=700&q=85&auto=format&fit=crop",
  "Hyundai Creta EV":
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=700&q=85&auto=format&fit=crop",
  "MG ZS EV":
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=700&q=85&auto=format&fit=crop",
  "Range Rover Sport EV":
    "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=700&q=85&auto=format&fit=crop",
  "Kia EV6":
    "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=700&q=85&auto=format&fit=crop",
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=700&q=85&auto=format&fit=crop";

const STATUS_TINT = {
  ACTIVE: "rgba(16,185,129,0.06)",
  IDLE: "rgba(107,114,128,0.12)",
  CHARGING: "rgba(6,182,212,0.10)",
  ALERT: "rgba(239,68,68,0.18)",
  MANUAL: "rgba(168,85,247,0.12)",
  CLEANING: "rgba(249,115,22,0.12)",
};

const STATUS_COLORS_MAP = {
  ACTIVE: "#10b981",
  IDLE: "#6b7280",
  CHARGING: "#06b6d4",
  ALERT: "#ef4444",
  MANUAL: "#a855f7",
  CLEANING: "#f97316",
};

// ── Real vehicle photo with overlay effects ─────────────────
function VehiclePhoto({ brand, model, status, vehicleColor }) {
  const key = `${brand?.trim()} ${model?.trim()}`;
  const imgUrl = VEHICLE_IMAGES[key] ?? FALLBACK_IMAGE;
  console.log("Vehicle Key:", key, VEHICLE_IMAGES[key]);
  const tint = STATUS_TINT[status] || "transparent";
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden bg-fleet-card border border-fleet-border"
      style={{ aspectRatio: "16/9" }}
    >
      {/* Shimmer while loading */}
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-fleet-surface via-fleet-card to-fleet-surface animate-pulse" />
      )}
      {/* Car photo */}

      <img
        src={imgUrl}
        alt={`${brand} ${model}`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setErrored(true);
          setLoaded(true);
        }}
        className="w-full h-full object-cover opacity-100"
      />
      {/* Status colour tint */}
      <div className="absolute inset-0" style={{ background: tint }} />
      {/* Bottom gradient for text readability */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16"
        style={{
          background: "linear-gradient(to top, rgba(6,13,26,0.9), transparent)",
        }}
      />
      {/* Brand + model label */}
      <div className="absolute bottom-2 left-3 flex items-center gap-2">
        <div
          className="w-3 h-3 rounded-full border border-white/30"
          style={{ background: vehicleColor || "#3b82f6" }}
        />
        <span className="text-xs font-bold text-white">{brand}</span>
        <span className="text-[10px] text-white/60">{model}</span>
      </div>

      {/* Status badge */}
      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10">
        <span
          className="text-[9px] font-bold"
          style={{ color: STATUS_COLORS_MAP[status] || "#6b7280" }}
        >
          ● {status}
        </span>
      </div>

      {/* Special status overlays */}
      {status === "CHARGING" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl animate-pulse drop-shadow-lg">⚡</span>
        </div>
      )}
      {status === "ALERT" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl animate-bounce">🚨</span>
        </div>
      )}
      {status === "CLEANING" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl animate-pulse">🧹</span>
        </div>
      )}
    </div>
  );
}

// ── Animated Camera Feed ─────────────────────────────────────
function CameraFeed({ label, vehicleSpeed = 40, isMain = false }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const frameRef = useRef(0);
  const [fps, setFps] = useState(30);
  const fpsCount = useRef(0);
  const lastFpsTs = useRef(Date.now());

  //  camera scene drawing logic
  const drawScene = useCallback(
    (ctx, w, h, f, spd) => {
      ctx.clearRect(0, 0, w, h);

      // ── FRONT CAMERA ────────────────────────────────────────
      if (label === "FRONT") {
        // Sky
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.44);
        sky.addColorStop(0, "#060d1a");
        sky.addColorStop(1, "#0f2540");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h * 0.44);

        // City skyline
        ctx.fillStyle = "#0a1628";
        const bldgs = [
          [0, 0.28, 0.09, 0.16],
          [0.07, 0.22, 0.06, 0.22],
          [0.14, 0.3, 0.05, 0.14],
          [0.2, 0.18, 0.09, 0.26],
          [0.3, 0.25, 0.06, 0.19],
          [0.38, 0.14, 0.1, 0.3],
          [0.5, 0.21, 0.08, 0.23],
          [0.6, 0.28, 0.07, 0.16],
          [0.68, 0.17, 0.09, 0.27],
          [0.78, 0.23, 0.07, 0.21],
          [0.86, 0.3, 0.07, 0.14],
          [0.94, 0.24, 0.06, 0.2],
        ];
        bldgs.forEach(([bx, by, bw, bh]) => {
          ctx.fillStyle = "#0a1628";
          ctx.fillRect(bx * w, by * h, bw * w, bh * h);
          for (let wx = bx * w + 3; wx < (bx + bw) * w - 3; wx += 6) {
            for (let wy = by * h + 4; wy < (by + bh) * h - 4; wy += 8) {
              if (Math.random() > 0.45) {
                ctx.fillStyle = `rgba(255,220,80,${0.2 + Math.random() * 0.4})`;
                ctx.fillRect(wx, wy, 3, 3);
              }
            }
          }
        });

        // Road
        const road = ctx.createLinearGradient(0, h * 0.44, 0, h);
        road.addColorStop(0, "#1a2d45");
        road.addColorStop(1, "#0a1220");
        ctx.fillStyle = road;
        ctx.fillRect(0, h * 0.44, w, h * 0.56);

        // Vanishing point
        const vx = w / 2 + Math.sin(f * 0.007) * w * 0.025;
        const vy = h * 0.45;

        // Road edges
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(-w * 0.05, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(w * 1.05, h);
        ctx.stroke();

        // Animated dashes
        const off = (f * spd * 0.35) % 50;
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 2;
        ctx.setLineDash([16, 18]);
        for (let t = 0; t < 1; t += 0.14) {
          const p = (t + off / 400) % 1;
          const ly = vy + p * (h - vy);
          const lw = p * w * 0.28;
          ctx.beginPath();
          ctx.moveTo(vx - lw * 0.35, ly);
          ctx.lineTo(vx + lw * 0.35, ly);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Street lights
        [-0.38, 0.38].forEach((side) => {
          const lx = vx + side * w;
          const ly2 = h * 0.43;
          ctx.strokeStyle = "rgba(255,200,80,0.45)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx, h);
          ctx.lineTo(lx, ly2);
          ctx.lineTo(lx + side * 18, ly2 - 10);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(lx + side * 18, ly2 - 10, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,220,80,${0.5 + Math.sin(f * 0.12) * 0.15})`;
          ctx.fill();
        });

        // Night glow
        const glow = ctx.createRadialGradient(
          w / 2,
          h * 0.44,
          5,
          w / 2,
          h * 0.44,
          w * 0.4,
        );
        glow.addColorStop(0, "rgba(59,130,246,0.07)");
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // AI detection overlays (main camera only)
        if (isMain) {
          // Vehicle detection box
          const dvx = vx + Math.sin(f * 0.04) * w * 0.05;
          const dvy = vy + (h - vy) * 0.28;
          const dvw = w * 0.13;
          const dvh = h * 0.17;
          ctx.strokeStyle = "rgba(16,185,129,0.75)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(dvx - dvw / 2, dvy, dvw, dvh);
          // Corner marks
          const cm = 6;
          [
            [dvx - dvw / 2, dvy],
            [dvx + dvw / 2 - cm, dvy],
            [dvx - dvw / 2, dvy + dvh - cm],
            [dvx + dvw / 2 - cm, dvy + dvh - cm],
          ].forEach(([cx, cy]) => {
            ctx.strokeRect(cx, cy, cm, cm);
          });
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.fillRect(dvx - dvw / 2, dvy - 11, 55, 10);
          ctx.fillStyle = "#10b981";
          ctx.font = `bold ${Math.max(6, h * 0.065)}px monospace`;
          ctx.textAlign = "left";
          ctx.fillText(`VEH 96%`, dvx - dvw / 2 + 2, dvy - 3);

          // Pedestrian box
          const px = vx + w * 0.22 + Math.sin(f * 0.03) * 8;
          const py = vy + (h - vy) * 0.22;
          ctx.strokeStyle = "rgba(251,191,36,0.7)";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px, py, w * 0.07, h * 0.14);
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.fillRect(px, py - 10, 45, 9);
          ctx.fillStyle = "#fbbf24";
          ctx.font = `bold ${Math.max(6, h * 0.06)}px monospace`;
          ctx.fillText(`PED 89%`, px + 2, py - 2);

          // HUD bottom
          ctx.fillStyle = "rgba(16,185,129,0.55)";
          ctx.font = `${Math.max(6, h * 0.065)}px monospace`;
          ctx.textAlign = "left";
          ctx.fillText("LANE: CENTERED", 4, h - 14);
          ctx.textAlign = "right";
          ctx.fillStyle = "rgba(59,130,246,0.65)";
          ctx.fillText(
            `DIST: ${(20 + Math.sin(f * 0.05) * 5).toFixed(0)}m`,
            w - 4,
            h - 14,
          );
        }

        // ── REAR CAMERA ──────────────────────────────────────────
      } else if (label === "REAR") {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#060d1a");
        bg.addColorStop(0.5, "#0f1e30");
        bg.addColorStop(1, "#060d1a");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const vx = w / 2;
        const vy = h * 0.4;
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(-w * 0.1, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(w * 1.1, h);
        ctx.stroke();
        const off2 = (f * spd * 0.28) % 48;
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([14, 22]);
        for (let t = 0; t < 1; t += 0.13) {
          const p = (t + off2 / 300) % 1;
          const ly = vy + p * (h - vy);
          const lw = p * w * 0.32;
          ctx.beginPath();
          ctx.moveTo(vx - lw * 0.32, ly);
          ctx.lineTo(vx + lw * 0.32, ly);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        // Vehicle ahead tail lights
        const cd = 0.28 + Math.sin(f * 0.018) * 0.06;
        const cy2 = vy + cd * (h - vy);
        const cw2 = cd * w * 0.32;
        ctx.fillStyle = `rgba(239,68,68,${0.55 + Math.sin(f * 0.07) * 0.2})`;
        ctx.fillRect(vx - cw2 / 2, cy2 - 4, cw2 * 0.26, 5);
        ctx.fillRect(vx + cw2 / 2 - cw2 * 0.26, cy2 - 4, cw2 * 0.26, 5);
        ctx.fillStyle = "rgba(239,68,68,0.15)";
        ctx.fillRect(vx - cw2 / 2 - 4, cy2 - 10, cw2 + 8, 14);

        // ── LEFT CAMERA ──────────────────────────────────────────
      } else if (label === "LEFT") {
        const bg2 = ctx.createLinearGradient(0, 0, 0, h);
        bg2.addColorStop(0, "#060d1a");
        bg2.addColorStop(1, "#0f1e30");
        ctx.fillStyle = bg2;
        ctx.fillRect(0, 0, w, h);
        // Moving buildings parallax
        const bOff = (f * spd * 0.55) % w;
        [
          [0, 0.2, 0.1, 0.25],
          [0.15, 0.15, 0.08, 0.3],
          [0.28, 0.22, 0.09, 0.23],
          [0.42, 0.17, 0.1, 0.28],
          [0.56, 0.24, 0.08, 0.21],
          [0.7, 0.13, 0.11, 0.32],
          [0.83, 0.2, 0.08, 0.25],
          [0.92, 0.17, 0.08, 0.28],
        ].forEach(([bx, by, bw, bh]) => {
          const rx =
            ((((bx * w - bOff * 1.3) % (w * 1.2)) + w * 1.2) % (w * 1.2)) -
            w * 0.1;
          ctx.fillStyle = "#0a1628";
          ctx.fillRect(rx, by * h, bw * w, bh * h);
          ctx.fillStyle = "rgba(255,220,100,0.22)";
          for (let wx = rx + 3; wx < rx + bw * w - 3; wx += 7) {
            for (let wy = by * h + 3; wy < (by + bh) * h - 3; wy += 9) {
              if (Math.random() > 0.48) ctx.fillRect(wx, wy, 3.5, 3.5);
            }
          }
        });
        // Horizon
        ctx.fillStyle = "#0a1628";
        ctx.fillRect(0, h * 0.48, w, h * 0.04);
        // Road
        const rd = ctx.createLinearGradient(0, h * 0.52, 0, h);
        rd.addColorStop(0, "#1a2d45");
        rd.addColorStop(1, "#0a1220");
        ctx.fillStyle = rd;
        ctx.fillRect(0, h * 0.52, w, h * 0.48);
        // Moving kerb marks
        const kOff = (f * spd * 0.9) % 36;
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        for (let kx = -kOff; kx < w; kx += 36)
          ctx.fillRect(kx, h * 0.73, 18, 3);
        // Auto-rickshaw silhouette
        const rkx = (((f * spd * 0.6) % w) + w) % w;
        ctx.fillStyle = "rgba(255,150,50,0.35)";
        ctx.fillRect(rkx, h * 0.55, 20, 15);
        ctx.fillStyle = "rgba(255,200,0,0.3)";
        ctx.fillRect(rkx + 15, h * 0.58, 5, 5);

        // ── RIGHT CAMERA ─────────────────────────────────────────
      } else if (label === "RIGHT") {
        const bg3 = ctx.createLinearGradient(0, 0, 0, h);
        bg3.addColorStop(0, "#060d1a");
        bg3.addColorStop(1, "#0f1e30");
        ctx.fillStyle = bg3;
        ctx.fillRect(0, 0, w, h);
        const bOff2 = (f * spd * 0.5) % w;
        [
          [0.05, 0.22, 0.09, 0.23],
          [0.18, 0.16, 0.1, 0.29],
          [0.32, 0.2, 0.08, 0.25],
          [0.44, 0.14, 0.11, 0.31],
          [0.58, 0.23, 0.09, 0.22],
          [0.72, 0.18, 0.1, 0.27],
          [0.85, 0.21, 0.08, 0.24],
        ].forEach(([bx, by, bw, bh]) => {
          const rx = (bx * w + bOff2 * 1.2) % (w * 1.2);
          ctx.fillStyle = "#0d1f35";
          ctx.fillRect(rx, by * h, bw * w, bh * h);
          ctx.fillStyle = "rgba(255,220,100,0.18)";
          for (let wx = rx + 3; wx < rx + bw * w - 3; wx += 7) {
            for (let wy = by * h + 3; wy < (by + bh) * h - 3; wy += 9) {
              if (Math.random() > 0.5) ctx.fillRect(wx, wy, 3, 3);
            }
          }
        });
        ctx.fillStyle = "#0a1628";
        ctx.fillRect(0, h * 0.48, w, h * 0.04);
        const rd2 = ctx.createLinearGradient(0, h * 0.52, 0, h);
        rd2.addColorStop(0, "#1a2d45");
        rd2.addColorStop(1, "#0a1220");
        ctx.fillStyle = rd2;
        ctx.fillRect(0, h * 0.52, w, h * 0.48);
        // Yellow lane line
        const lOff = (f * spd * 0.8) % 44;
        ctx.strokeStyle = "rgba(255,200,0,0.4)";
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 16]);
        ctx.beginPath();
        ctx.moveTo((-lOff % w) * 0.1, h * 0.6);
        ctx.lineTo(w, h * 0.6);
        ctx.stroke();
        ctx.setLineDash([]);

        // ── INTERIOR CAMERA ──────────────────────────────────────
      } else if (label === "INTERIOR") {
        // Dark cabin
        ctx.fillStyle = "#080e1a";
        ctx.fillRect(0, 0, w, h);
        // Windshield view
        const wsGrad = ctx.createLinearGradient(0, 0, 0, h * 0.44);
        wsGrad.addColorStop(0, "#060d1a");
        wsGrad.addColorStop(1, "#0f2540");
        ctx.fillStyle = wsGrad;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, 0);
        ctx.lineTo(w * 0.86, 0);
        ctx.lineTo(w * 0.78, h * 0.44);
        ctx.lineTo(w * 0.22, h * 0.44);
        ctx.closePath();
        ctx.fill();
        // Road in windshield
        ctx.fillStyle = "#1a2d45";
        ctx.fillRect(w * 0.22, h * 0.3, w * 0.56, h * 0.14);
        // Moving dashes through windshield
        const wd = (f * spd * 0.2) % 20;
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(w * 0.48, h * 0.35 + (wd % 10), w * 0.04, 5);
        // Dashboard panel
        const dashGrad = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.65);
        dashGrad.addColorStop(0, "#1a2d45");
        dashGrad.addColorStop(1, "#080e1a");
        ctx.fillStyle = dashGrad;
        ctx.fillRect(0, h * 0.44, w, h * 0.22);
        // Blue ambient dash glow
        ctx.fillStyle = `rgba(59,130,246,${0.12 + Math.sin(f * 0.06) * 0.05})`;
        ctx.fillRect(0, h * 0.44, w, h * 0.22);
        // Steering wheel
        const swX = w * 0.5;
        const swY = h * 0.75;
        const swR = Math.min(w, h) * 0.18;
        ctx.strokeStyle = "#2d4a6a";
        ctx.lineWidth = Math.max(3, h * 0.04);
        ctx.beginPath();
        ctx.arc(swX, swY, swR, 0, Math.PI * 2);
        ctx.stroke();
        [0, 120, 240].forEach((angle) => {
          const rad = (angle * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(swX, swY);
          ctx.lineTo(
            swX + Math.cos(rad) * swR * 0.9,
            swY + Math.sin(rad) * swR * 0.9,
          );
          ctx.stroke();
        });
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(swX, swY, swR * 0.14, 0, Math.PI * 2);
        ctx.fill();
        // Speed gauge left
        ctx.strokeStyle = "rgba(59,130,246,0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.24, h * 0.53, h * 0.065, Math.PI * 0.75, Math.PI * 2.25);
        ctx.stroke();
        ctx.fillStyle = "#10b981";
        ctx.font = `bold ${Math.max(7, h * 0.052)}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(spd)}`, w * 0.24, h * 0.565);
        ctx.font = `${Math.max(5, h * 0.03)}px monospace`;
        ctx.fillStyle = "#64748b";
        ctx.fillText("km/h", w * 0.24, h * 0.595);
        // Battery gauge right
        ctx.strokeStyle = "rgba(6,182,212,0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.76, h * 0.53, h * 0.065, Math.PI * 0.75, Math.PI * 2.25);
        ctx.stroke();
        ctx.fillStyle = "#06b6d4";
        ctx.font = `bold ${Math.max(9, h * 0.055)}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText("⚡", w * 0.76, h * 0.555);
        // AC vents
        ctx.strokeStyle = "#1e3a5f";
        ctx.lineWidth = 1;
        [0.3, 0.4, 0.6, 0.7].forEach((vx2) => {
          ctx.beginPath();
          ctx.arc(vx2 * w, h * 0.49, h * 0.024, 0, Math.PI * 2);
          ctx.stroke();
        });
        // Headrests
        ctx.fillStyle = "#111e30";
        ctx.fillRect(w * 0.06, h * 0.83, w * 0.38, h * 0.17);
        ctx.fillRect(w * 0.56, h * 0.83, w * 0.38, h * 0.17);
        ctx.strokeStyle = "#1e3a5f";
        ctx.lineWidth = 1;
        ctx.strokeRect(w * 0.08, h * 0.85, w * 0.34, h * 0.13);
        ctx.strokeRect(w * 0.58, h * 0.85, w * 0.34, h * 0.13);
      }

      // ── Universal: vignette + timestamp ─────────────────────
      const vig = ctx.createRadialGradient(
        w / 2,
        h / 2,
        h * 0.15,
        w / 2,
        h / 2,
        h * 0.85,
      );
      vig.addColorStop(0, "transparent");
      vig.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      if (isMain) {
        const ts = new Date();
        const hh = ts.getHours().toString().padStart(2, "0");
        const mm = ts.getMinutes().toString().padStart(2, "0");
        const ss = ts.getSeconds().toString().padStart(2, "0");
        ctx.font = `${Math.max(7, h * 0.065)}px monospace`;
        ctx.fillStyle = "rgba(255,255,255,0.3)";
        ctx.textAlign = "left";
        ctx.fillText(`${hh}:${mm}:${ss}`, 4, h - 4);
      }
    },
    [label, isMain],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    console.log("Canvas:", canvasRef.current);
    const w = canvas.width;
    const h = canvas.height;

    const loop = () => {
      frameRef.current++;
      fpsCount.current++;
      drawScene(ctx, w, h, frameRef.current, vehicleSpeed);
      animRef.current = requestAnimationFrame(loop);
    };

    const fpsClock = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - lastFpsTs.current) / 1000;
      setFps(Math.round(fpsCount.current / elapsed));
      fpsCount.current = 0;
      lastFpsTs.current = now;
    }, 1000);

    animRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animRef.current);
      clearInterval(fpsClock);
    };
  }, [drawScene, vehicleSpeed]);

  const cW = isMain ? 480 : 160;
  const cH = isMain ? 270 : 90;

  return (
    <div
      className="relative rounded-lg overflow-hidden bg-black border border-fleet-border"
      style={{ aspectRatio: "16/9" }}
    >
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full bg-black"
      />
      <div className="camera-scanline" />

      {/* Label */}
      <div className="absolute top-1.5 left-2 flex items-center gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[8px] font-bold text-emerald-400 bg-black/55 px-1.5 py-0.5 rounded tracking-widest">
          {label}
        </span>
      </div>

      {/* REC */}
      <div className="absolute top-1.5 right-2 flex items-center gap-1 bg-black/55 px-1.5 py-0.5 rounded">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <span className="text-[8px] font-bold text-red-400">REC</span>
      </div>

      {/* FPS (main only) */}
      {isMain && (
        <div className="absolute bottom-1.5 right-2 text-[7px] text-white/40 bg-black/40 px-1.5 py-0.5 rounded font-mono">
          {fps} FPS · WebRTC
        </div>
      )}
    </div>
  );
}

// ── Gauge ──────────────────────────────────────────────────────
function Gauge({ label, value, max, unit, color, warning }) {
  const pct = Math.min(100, (value / max) * 100);
  const isWarn = warning && value > warning;
  return (
    <div className="bg-fleet-card border border-fleet-border rounded-lg p-3">
      <div className="text-[9px] text-fleet-muted uppercase tracking-wider mb-2">
        {label}
      </div>
      <div className="flex items-end gap-1 mb-1.5">
        <span
          className="text-lg font-bold"
          style={{ color: isWarn ? "#ef4444" : color }}
        >
          {typeof value === "number" ? value.toFixed(1) : value}
        </span>
        <span className="text-[10px] text-fleet-muted mb-0.5">{unit}</span>
      </div>
      <div className="w-full h-1.5 bg-fleet-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: isWarn ? "#ef4444" : color }}
        />
      </div>
    </div>
  );
}

// ── Takeover Panel ─────────────────────────────────────────────
function TakeoverPanel({ vehicle, onTakeover, onRelease }) {
  const [latency, setLatency] = useState(null);
  const [active, setActive] = useState(false);
  const [protocol, setProtocol] = useState("IDLE");

  const start = () => {
    setProtocol("CONNECTING");
    onTakeover(vehicle.id);
    setTimeout(() => setProtocol("CONNECTED"), 800);
    setTimeout(() => setLatency(Math.floor(Math.random() * 40) + 18), 900);
    setActive(true);
  };
  const release = () => {
    setProtocol("IDLE");
    setLatency(null);
    setActive(false);
    onRelease(vehicle.id);
  };

  return (
    <div
      className={`border rounded-lg p-3 ${active ? "border-purple-500/50 bg-purple-950/30" : "border-fleet-border bg-fleet-card"}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] font-bold text-white uppercase">
          🛰 Remote Takeover
        </div>
        <div
          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
            protocol === "CONNECTED"
              ? "bg-purple-900/50 text-purple-300"
              : protocol === "CONNECTING"
                ? "bg-yellow-900/50 text-yellow-300 animate-pulse"
                : "bg-fleet-border text-fleet-muted"
          }`}
        >
          {protocol}
        </div>
      </div>
      <div className="space-y-1 mb-3">
        {[
          { l: "Socket Auth", d: active },
          { l: "WebRTC Offer/Answer", d: protocol === "CONNECTED" },
          { l: "ICE Candidates", d: protocol === "CONNECTED" },
          { l: "Media Channel Open", d: protocol === "CONNECTED" },
        ].map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`w-1.5 h-1.5 rounded-full ${s.d ? "bg-emerald-400" : "bg-fleet-border"}`}
            />
            <span
              className={`text-[9px] ${s.d ? "text-emerald-400" : "text-fleet-muted"}`}
            >
              {s.l}
            </span>
            {s.d && i === 3 && latency && (
              <span className="text-[9px] text-cyan-400 ml-auto">
                ⚡{latency}ms
              </span>
            )}
          </div>
        ))}
      </div>
      {latency && (
        <div className="flex items-center gap-2 bg-fleet-surface rounded p-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] text-fleet-muted">Latency:</span>
          <span className="text-xs font-bold text-emerald-400">
            {latency}ms
          </span>
          <span className="text-[9px] text-fleet-muted ml-auto">
            Sub-second ✓
          </span>
        </div>
      )}
      {!active ? (
        <button
          onClick={start}
          className="w-full py-2 text-[10px] font-bold rounded bg-purple-900/40 text-purple-300 border border-purple-700/50 hover:bg-purple-800/40 transition-colors"
        >
          🎮 INITIATE TAKEOVER
        </button>
      ) : (
        <button
          onClick={release}
          className="w-full py-2 text-[10px] font-bold rounded bg-red-900/40 text-red-300 border border-red-700/50 hover:bg-red-800/40 transition-colors"
        >
          🔓 RELEASE CONTROL
        </button>
      )}
    </div>
  );
}

// ── Constants ──────────────────────────────────────────────────
const CAMERA_LABELS = ["FRONT", "REAR", "LEFT", "RIGHT", "INTERIOR"];
const STATUS_CONFIG = {
  ACTIVE: { color: "#10b981", label: "Active", glow: "glow-green" },
  IDLE: { color: "#6b7280", label: "Idle", glow: "" },
  CHARGING: { color: "#06b6d4", label: "Charging", glow: "glow-blue" },
  ALERT: { color: "#ef4444", label: "Alert", glow: "glow-red" },
  MANUAL: { color: "#a855f7", label: "Manual", glow: "glow-purple" },
  CLEANING: { color: "#f97316", label: "Cleaning", glow: "glow-orange" },
};
const PRIORITY_COLORS = {
  CRITICAL: "text-red-400",
  HIGH: "text-orange-400",
  MEDIUM: "text-yellow-400",
  NORMAL: "text-fleet-muted",
};

// ── Main Modal ─────────────────────────────────────────────────
export default function VehicleShowcaseModal({
  vehicle,
  onClose,
  onCommand,
  onForceCharge,
  onForceClean,
  onTakeover,
  onRelease,
}) {
  const [activeCam, setActiveCam] = useState("FRONT");
  if (!vehicle) return null;

  const cfg = STATUS_CONFIG[vehicle.status] || STATUS_CONFIG.IDLE;
  const tempColor =
    vehicle.temperature > 45
      ? "#ef4444"
      : vehicle.temperature > 38
        ? "#f59e0b"
        : "#10b981";
  const battColor =
    vehicle.battery_level > 40
      ? "#10b981"
      : vehicle.battery_level > 15
        ? "#f59e0b"
        : "#ef4444";

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-fleet-surface border border-fleet-border rounded-2xl w-[96vw] max-w-6xl max-h-[94vh] overflow-y-auto vehicle-card-glow">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-fleet-border sticky top-0 bg-fleet-surface z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-white">{vehicle.id}</h2>
              <div
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${cfg.glow}`}
                style={{
                  background: `${cfg.color}22`,
                  color: cfg.color,
                  border: `1px solid ${cfg.color}44`,
                }}
              >
                {cfg.label}
              </div>
              <div
                className={`text-[9px] font-bold ${PRIORITY_COLORS[vehicle.priority] || "text-fleet-muted"}`}
              >
                {vehicle.priority} PRIORITY
              </div>
            </div>
            <div className="text-[10px] text-fleet-muted mt-0.5">
              {vehicle.brand} {vehicle.model} · {vehicle.plateNumber} ·{" "}
              {vehicle.zone}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-fleet-card border border-fleet-border text-fleet-muted hover:text-white hover:border-red-500/50 transition-colors flex items-center justify-center text-xs font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-4 grid grid-cols-12 gap-4">
          {/* LEFT: photo + cameras */}
          <div className="col-span-12 lg:col-span-5 space-y-3">
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="text-[9px] text-fleet-muted uppercase tracking-widest mb-2 font-bold flex justify-between">
                <span>
                  🚗 {vehicle.brand} {vehicle.model}
                </span>
                <span className="text-blue-400">{vehicle.vehicleType}</span>
              </div>
              <VehiclePhoto
                brand={vehicle.brand}
                model={vehicle.model}
                status={vehicle.status}
                vehicleColor={vehicle.vehicleColor}
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  { label: "Range", value: `${vehicle.maxRange}km` },
                  { label: "Seats", value: vehicle.seats },
                  { label: "Plate", value: vehicle.plateNumber },
                  { label: "Trips", value: vehicle.trips_completed || 0 },
                  {
                    label: "⭐",
                    value: (vehicle.passenger_rating || 0).toFixed(1),
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center gap-1 bg-fleet-surface border border-fleet-border rounded px-2 py-0.5"
                  >
                    <span className="text-[8px] text-fleet-muted">
                      {s.label}:
                    </span>
                    <span className="text-[9px] font-bold text-white">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cameras */}
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[9px] text-fleet-muted uppercase tracking-widest font-bold">
                  📹 Live Feeds
                </div>
                <div className="flex gap-1">
                  {CAMERA_LABELS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setActiveCam(c)}
                      className={`text-[7px] px-1.5 py-0.5 rounded font-bold transition-colors border ${
                        activeCam === c
                          ? "bg-blue-600 text-white border-blue-500"
                          : "bg-fleet-surface text-fleet-muted hover:text-white border-fleet-border"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-2">
                <CameraFeed
                  label={activeCam}
                  vehicleSpeed={vehicle.speed}
                  isMain={true}
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {CAMERA_LABELS.filter((c) => c !== activeCam).map((c) => (
                  <div
                    key={c}
                    onClick={() => setActiveCam(c)}
                    className="cursor-pointer rounded-lg overflow-hidden opacity-55 hover:opacity-100 transition-opacity hover:border-blue-500/50 border border-fleet-border"
                  >
                    <CameraFeed
                      label={c}
                      vehicleSpeed={vehicle.speed}
                      isMain={false}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* MIDDLE: telemetry */}
          <div className="col-span-12 lg:col-span-4 space-y-3">
            {/* Battery */}
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="text-[9px] text-fleet-muted uppercase tracking-widest mb-2 font-bold">
                🔋 Battery
              </div>
              <div className="flex justify-between text-[10px] text-fleet-muted mb-1">
                <span>LEVEL</span>
                <span
                  style={{ color: battColor }}
                  className="font-bold text-sm"
                >
                  {vehicle.battery_level.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-3 bg-fleet-border rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${vehicle.battery_level}%`,
                    background: battColor,
                    boxShadow: `0 0 10px ${battColor}`,
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-fleet-surface rounded-lg p-2 text-center">
                  <div className="text-[8px] text-fleet-muted">Range</div>
                  <div className="text-sm font-bold text-blue-400">
                    {vehicle.predictive_range_km}km
                  </div>
                </div>
                <div className="bg-fleet-surface rounded-lg p-2 text-center">
                  <div className="text-[8px] text-fleet-muted">Max</div>
                  <div className="text-sm font-bold text-white">
                    {vehicle.maxRange}km
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Gauge
                label="Speed"
                value={vehicle.speed}
                max={80}
                unit="km/h"
                color="#3b82f6"
              />
              <Gauge
                label="Temp"
                value={vehicle.temperature}
                max={65}
                unit="°C"
                color={tempColor}
                warning={45}
              />
              <Gauge
                label="Demand"
                value={vehicle.trip_demand || 0}
                max={100}
                unit="%"
                color="#f59e0b"
              />
              <Gauge
                label="Hygiene"
                value={vehicle.cleaning_score || 0}
                max={100}
                unit="%"
                color="#f97316"
                warning={30}
              />
            </div>
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="text-[9px] text-fleet-muted uppercase tracking-widest font-bold mb-2">
                📊 Stats
              </div>
              {[
                {
                  label: "Odometer",
                  value: `${vehicle.odometer_km?.toFixed(0) || 0}km`,
                },
                { label: "Route Cost", value: vehicle.routing_cost },
                { label: "Zone", value: vehicle.zone || "—" },
                {
                  label: "Cabin RH",
                  value: `${vehicle.cabin_humidity?.toFixed(0) || "—"}%`,
                },
              ].map((r) => (
                <div
                  key={r.label}
                  className="flex justify-between py-1 border-b border-fleet-border/30 last:border-0"
                >
                  <span className="text-[9px] text-fleet-muted">{r.label}</span>
                  <span className="text-[9px] font-bold text-white font-mono">
                    {r.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="text-[9px] text-fleet-muted uppercase tracking-widest font-bold mb-2">
                📍 GPS
              </div>
              <div className="font-mono text-[10px] space-y-1">
                <div>
                  LAT:{" "}
                  <span className="text-white">
                    {vehicle.latitude?.toFixed(5)}
                  </span>
                </div>
                <div>
                  LNG:{" "}
                  <span className="text-white">
                    {vehicle.longitude?.toFixed(5)}
                  </span>
                </div>
                <div>
                  HDG:{" "}
                  <span className="text-white">
                    {vehicle.heading?.toFixed(0)}°
                  </span>
                </div>
              </div>
            </div>
            {vehicle.tire_pressure && (
              <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
                <div className="text-[9px] text-fleet-muted uppercase tracking-widest font-bold mb-2">
                  🔧 Tire PSI
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {["FL", "FR", "RL", "RR"].map((pos, i) => {
                    const psi = vehicle.tire_pressure[i] || 32;
                    return (
                      <div
                        key={pos}
                        className="bg-fleet-surface rounded p-1.5 text-center"
                      >
                        <div className="text-[8px] text-fleet-muted">{pos}</div>
                        <div
                          className={`text-xs font-bold ${psi >= 30 && psi <= 35 ? "text-emerald-400" : "text-red-400"}`}
                        >
                          {psi}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: controls */}
          <div className="col-span-12 lg:col-span-3 space-y-3">
            <TakeoverPanel
              vehicle={vehicle}
              onTakeover={onTakeover}
              onRelease={onRelease}
            />
            <div className="bg-fleet-card border border-fleet-border rounded-xl p-3">
              <div className="text-[9px] text-fleet-muted uppercase tracking-widest font-bold mb-2">
                🎛 Commands
              </div>
              <div className="space-y-1.5">
                {[
                  {
                    label: "▶ RESUME AUTONOMOUS",
                    cmd: "RESUME",
                    cls: "emerald",
                  },
                  { label: "⏸ SET IDLE", cmd: "IDLE", cls: "gray" },
                  { label: "🕹 MANUAL OVERRIDE", cmd: "MANUAL", cls: "purple" },
                  {
                    label: "🛑 EMERGENCY STOP",
                    cmd: "EMERGENCY_STOP",
                    cls: "red",
                  },
                ].map((b) => (
                  <button
                    key={b.cmd}
                    onClick={() => onCommand(vehicle.id, b.cmd)}
                    className={`w-full py-1.5 text-[9px] font-bold rounded-lg transition-colors
                      bg-${b.cls}-900/40 text-${b.cls}-400 border border-${b.cls}-800/50 hover:bg-${b.cls}-800/40`}
                  >
                    {b.label}
                  </button>
                ))}
                <div className="border-t border-fleet-border pt-1.5 space-y-1.5">
                  <button
                    onClick={() => onForceCharge(vehicle.id)}
                    className="w-full py-1.5 text-[9px] font-bold rounded-lg bg-cyan-900/40 text-cyan-400 border border-cyan-800/50 hover:bg-cyan-800/40 transition-colors"
                  >
                    ⚡ FORCE CHARGE
                  </button>
                  <button
                    onClick={() => onForceClean(vehicle.id)}
                    className="w-full py-1.5 text-[9px] font-bold rounded-lg bg-orange-900/40 text-orange-400 border border-orange-800/50 hover:bg-orange-800/40 transition-colors"
                  >
                    🧹 DISPATCH CLEANING
                  </button>
                </div>
              </div>
            </div>
            {vehicle.teleoperation_reason && (
              <div className="bg-purple-950/40 border border-purple-700/50 rounded-xl p-3">
                <div className="text-[9px] text-purple-400 uppercase font-bold mb-1">
                  ⚠ Teleop Active
                </div>
                <div className="text-[9px] text-purple-300">
                  {vehicle.teleoperation_reason}
                </div>
                {vehicle.takeover_latency_ms && (
                  <div className="text-[9px] text-emerald-400 mt-1">
                    Latency: {vehicle.takeover_latency_ms}ms
                  </div>
                )}
              </div>
            )}
            {vehicle.assigned_station && (
              <div className="bg-cyan-950/40 border border-cyan-700/50 rounded-xl p-3">
                <div className="text-[9px] text-cyan-400 uppercase font-bold mb-1">
                  ⚡ Charging At
                </div>
                <div className="text-xs font-bold text-cyan-300">
                  {vehicle.assigned_station}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
