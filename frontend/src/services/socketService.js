import { io } from "socket.io-client";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

class SocketService {
  constructor() {
    this.socket = null;
  }
  connect() {
    if (this.socket?.connected) return this.socket;
    this.socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 5000,
    });
    this.socket.on("connect", () => console.log(`[Socket] ✅ Connected`));
    this.socket.on("disconnect", (r) => console.warn(`[Socket] ⚠️`, r));
    this.socket.on("connect_error", (e) =>
      console.error(`[Socket] ❌`, e.message),
    );
    return this.socket;
  }
  emit(event, data) {
    this.socket?.connected && this.socket.emit(event, data);
  }
  on(e, cb) {
    this.socket?.on(e, cb);
  }
  off(e, cb) {
    this.socket?.off(e, cb);
  }
  disconnect() {
    this.socket?.disconnect();
  }
}
export const socketService = new SocketService();
