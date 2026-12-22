import { io } from "socket.io-client";

const socketUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

const socket = io(socketUrl, {
  autoConnect: false,
  reconnectionAttempts: 5,
  timeout: 10000,
});

export default socket;
