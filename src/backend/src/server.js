const express = require("express");
const cors = require("cors");
require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

// db connect
console.log("--------------------------------------");
console.log("🔍 ĐANG KIỂM TRA MÃ BÍ MẬT TRONG .ENV:");
if (process.env.JWT_TOKEN_SECRET) {
  console.log("✅ KẾT QUẢ: Đã tìm thấy secret key!");
  // console.log("Key là:", process.env.ACCESS_TOKEN_SECRET); // Bỏ comment dòng này nếu muốn xem key
} else {
  console.log("❌ KẾT QUẢ: KHÔNG TÌM THẤY KEY!");
  console.log(
    "👉 Nguyên nhân: File .env chưa được đọc, sai tên file, hoặc chưa lưu."
  );
}
console.log("--------------------------------------");

// Import kết nối DB
const { connectMySQL, sequelize } = require("./config/mysql");
const connectMongoDB = require("./config/mongo");
const { setupAssociations } = require("./models/index");
const authRoute = require("./routes/auth.route");

// routes
const authRoutes = require("./routes/auth.route");
const postRoutes = require("./routes/post.route");
const interactionRoutes = require("./routes/interaction.route");
const messagingRoutes = require("./routes/messaging.route");
const userRoutes = require("./routes/user.route");
const adminRoutes = require("./routes/admin.route");
const uploadRoutes = require("./routes/upload.route");
const notificationRoutes = require("./routes/notification.route");
const playlistRoutes = require("./routes/playlist.route");
const searchRoutes = require("./routes/search.route");
const discoverRoutes = require("./routes/discover.route");
const videoProcessingRoutes = require("./routes/video.processing.route");
const settingsRoutes = require("./routes/settings.route");
const reportRoutes = require("./routes/report.route");
const studioRoutes = require("./routes/studio.route");
const emailVerificationRoutes = require("./routes/email.verification.route");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// mount api routes
app.use("/api", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/interactions", interactionRoutes);
app.use("/api/messages", messagingRoutes);
app.use("/api", settingsRoutes); // Must be before userRoutes to avoid /users/password matching /users/:id
app.use("/api/user", emailVerificationRoutes); // Email verification routes
app.use("/api", userRoutes);
app.use("/api", adminRoutes);
app.use("/api", uploadRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/discover", discoverRoutes);
app.use("/api/videos", videoProcessingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api", studioRoutes);

// health
app.get("/health", (req, res) => res.json({ message: "server is running" }));

const startServer = async () => {
  await connectMongoDB();
  await connectMySQL();

  // Setup model associations before syncing
  setupAssociations();

  // Dev convenience only: in production the schema is managed by migrations
  // (npm run db:migrate). alter:true issues ALTER TABLE on every start, which can
  // change data unreviewed and emits statements TiDB Cloud does not support.
  if (process.env.NODE_ENV !== "production") {
    await sequelize.sync({ alter: true }); // Sync models to DB
  }

  // Verify Cloudinary configuration
  const { verifyCloudinaryConfig } = require("./config/cloudinary");
  verifyCloudinaryConfig();

  // Start scheduled posts publisher
  const scheduledPostsPublisher = require("./jobs/scheduledPostsPublisher");
  scheduledPostsPublisher.start();

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // expose socket.io to services
  app.set("io", io);

  // socket auth (jwt)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("unauthorized"));
    try {
      const payload = jwt.verify(token, process.env.JWT_TOKEN_SECRET);
      socket.user = { id: payload.id };
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;

    // for notifications
    socket.join(`user:${userId}`);

    socket.on("conversation:join", (conversationId) => {
      const roomName = `conversation:${conversationId}`;
      socket.join(roomName);
      console.log(`User ${socket.user.id} đã join phòng: ${roomName}`);
    });

    socket.on("conversation:leave", (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on("typing:start", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:start", {
        conversationId,
        userId: userId,
      });
    });

    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit("typing:stop", {
        conversationId,
      });
    });

    socket.on("message:send", async (data, ack) => {
      try {
        const messagingService = require("./services/messaging.service");
        const Message = require("./models/Message_mongo");
        const Conversation = require("./models/Conversation_mongo");

        const msg = await messagingService.sendMessage(
          data.conversationId,
          userId,
          {
            text: data.text,
            attachments: data.attachments || [],
          }
        );

        const populated = await Message.findById(msg._id).populate(
          "sender",
          "username avatarUrl"
        );

        io.to(`conversation:${data.conversationId}`).emit(
          "message:new",
          populated
        );

        const conv = await Conversation.findById(data.conversationId).lean();
        if (conv && conv.participants) {
          conv.participants.forEach((pid) => {
            if (pid.toString() !== userId.toString()) {
              io.to(`user:${pid}`).emit("notification:new", {
                type: "message",
                conversationId: data.conversationId,
                messageId: msg._id,
                from: userId,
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

        io.to(`conversation:${conversationId}`).emit("message:read", {
          conversationId,
          userId,
        });
        if (ack) ack({ success: true });
      } catch (err) {
        if (ack) ack({ success: false, error: err.message });
      }
    });
  });

  httpServer.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`)
  );
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
