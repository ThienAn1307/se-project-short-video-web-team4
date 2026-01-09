const emitNotification = (app, userId, payload) => {
    // Safety check: ensure app exists and has get method
    if (!app || typeof app.get !== 'function') {
        console.warn('⚠️ emitNotification: app is not available or invalid');
        return;
    }
    
    const io = app.get("io");
    if (!io) {
        console.warn('⚠️ emitNotification: io instance not found in app');
        return;
    }

    io.to(`user:${userId}`).emit("notification:new", payload);
};

module.exports = emitNotification;
