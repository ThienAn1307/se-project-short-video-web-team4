const express = require("express");
const cors = require("cors");
require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

// db connect 
const connectMongoDB = require("./config/mongo");

// routes 
const authRoutes = require("./routes/auth.route");
const postRoutes = require("./routes/post.route");
const interactionRoutes = require("./routes/interaction.route"); 
const messagingRoutes = require("./routes/messaging.route");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.PORT || "http://localhost:3000", credentials: true }));
app.use(express.json());

// mount api routes
app.use("/", authRoutes);
app.use("/posts", postRoutes);
app.use("/", interactionRoutes);
app.use("/", messagingRoutes);

// health
app.get("/health", (req, res) => res.json({ message: "server is running" }));

const startServer = async () => {
  await connectMongoDB();

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.PORT || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  app.set("io", io);

  // socket auth (jwt)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("unauthorized"));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = { id: payload.id };
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;
    socket.join(`user:${userId}`);

    socket.on("message:send", async (data, ack) => {
      try {
        const messagingService = require("./services/messaging.service");
        const Message = require("./models/Message_mongo");
        const Conversation = require("./models/Conversation_mongo");

        const msg = await messagingService.sendMessage(data.conversationId, userId, {
          text: data.text,
          attachments: data.attachments || []
        });

        const populated = await Message.findById(msg._id).populate("sender", "username avatarUrl");

        io.to(`conversation:${data.conversationId}`).emit("message:new", populated);

        const conv = await Conversation.findById(data.conversationId).lean();
        if (conv && conv.participants) {
          conv.participants.forEach((pid) => {
            if (pid.toString() !== userId) {
              io.to(`user:${pid}`).emit("notification:new", {
                type: "message",
                conversationId: data.conversationId,
                messageId: msg._id,
                from: userId
              });
            }
          });
        }

        if (ack) ack({ success: true });
      } catch (err) {
        if (ack) ack({ success: false, error: err.message });
      }
    });

    socket.on("message:read", async ({ conversationId }, ack) => {
      try {
        const messagingService = require("./services/messaging.service");
        await messagingService.markMessagesRead(conversationId, userId);

        io.to(`conversation:${conversationId}`).emit("message:read", { conversationId, userId });
        if (ack) ack({ success: true });
      } catch (err) {
        if (ack) ack({ success: false, error: err.message });
      }
    });
  });

  httpServer.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
