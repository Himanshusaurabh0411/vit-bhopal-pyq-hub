import type { Server as HttpServer } from "http";
import { Server } from "socket.io";

export function createRealtimeServer(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.WEB_URL ?? "http://localhost:3000",
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    socket.on("chat:join", (chatId: string) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on("typing:start", ({ chatId, userId }: { chatId: string; userId: string }) => {
      socket.to(`chat:${chatId}`).emit("typing:start", { chatId, userId });
    });

    socket.on(
      "message:send",
      (payload: { chatId: string; senderId: string; body: string; type?: "TEXT" | "IMAGE" | "VOICE" }) => {
        const message = {
          id: crypto.randomUUID(),
          type: payload.type ?? "TEXT",
          body: payload.body,
          senderId: payload.senderId,
          createdAt: new Date().toISOString(),
          readBy: [payload.senderId]
        };

        io.to(`chat:${payload.chatId}`).emit("message:new", message);
      }
    );

    socket.on("message:read", ({ chatId, userId, messageId }: { chatId: string; userId: string; messageId: string }) => {
      socket.to(`chat:${chatId}`).emit("message:read", { userId, messageId, readAt: new Date().toISOString() });
    });

    socket.on("reaction:add", ({ chatId, messageId, emoji, userId }) => {
      io.to(`chat:${chatId}`).emit("reaction:add", { messageId, emoji, userId });
    });

    socket.on("match:unmatch", ({ chatId, userId }) => {
      io.to(`chat:${chatId}`).emit("match:unmatched", { userId, at: new Date().toISOString() });
    });
  });

  return io;
}
