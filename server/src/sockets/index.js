import { Server } from "socket.io";
import { env } from "../config/env.js";
import { authenticateSocket } from "./auth.js";
import { EVENTS } from "./events.js";
import { registerMeetingHandlers } from "./meeting.handlers.js";

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: env.clientUrl, credentials: true },
  });

  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    console.log(`socket connected: ${socket.id} (user ${socket.data.user.id})`);

    socket.on(EVENTS.SYSTEM.PING, (ack) => {
      if (typeof ack === "function") {
        ack({ pong: true, socketId: socket.id, at: Date.now() });
      }
    });

    registerMeetingHandlers(socket);

    socket.on("disconnect", (reason) => {
      console.log(`socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
}