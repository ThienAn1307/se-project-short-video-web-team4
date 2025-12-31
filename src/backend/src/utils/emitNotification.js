const emitNotification = (app, userId, payload) => {
    const io = app.get("io");
    if (!io) return;

    io.to(`user:${userId}`).emit("notification:new", payload);
};

module.exports = emitNotification;
