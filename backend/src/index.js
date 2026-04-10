/**
 * 🚀 APPLICATION ENTRY POINT
 */
const http = require("http");
const express = require("express");
const cors = require("cors");
const SocketManager = require("./sockets/SocketManager");

const PORT = process.env.PORT || 3001;
const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) =>
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "EV Fleet Control — India",
    uptime: process.uptime(),
  }),
);

const socketManager = new SocketManager(server);
socketManager.start();

server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║   EV Fleet Control — Bengaluru India     ║
║   Backend running on port ${PORT}           ║
║   WebSocket + WebRTC Signaling Ready     ║
╚══════════════════════════════════════════╝`);
});

process.on("SIGTERM", () => {
  socketManager.stop();
  server.close(() => process.exit(0));
});
