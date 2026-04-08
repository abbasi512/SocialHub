const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const PORT = process.env.PORT || 3001;

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  // 🔥 Setup Socket.IO
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    console.log("✅ User connected:", socket.id);

    socket.on("user:join", (userId) => {
      onlineUsers.set(socket.id, userId);
      socket.join(userId); // 🔥 important

      io.emit("user:online", { userId });
    });

    socket.on("message:send", ({ senderId, receiverId, content }) => {
      io.to(receiverId).emit("message:receive", {
        senderId,
        receiverId,
        content,
        createdAt: new Date().toISOString(),
      });
    });

    socket.on("user:typing", ({ senderId, receiverId }) => {
      io.to(receiverId).emit("user:typing", {
        senderId,
        isTyping: true,
      });
    });

    socket.on("user:stop-typing", ({ senderId, receiverId }) => {
      io.to(receiverId).emit("user:typing", {
        senderId,
        isTyping: false,
      });
    });

    socket.on("disconnect", () => {
      const userId = onlineUsers.get(socket.id);
      if (userId) {
        onlineUsers.delete(socket.id);
        io.emit("user:offline", { userId });
      }

      console.log("❌ User disconnected:", socket.id);
    });
  });

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});