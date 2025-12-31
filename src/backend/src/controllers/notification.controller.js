const NotificationService = require("../services/notification.service");

class NotificationController {
    async getNotifications(req, res) {
        try {
            const userId = req.user.id;
            const { page, limit, unreadOnly } = req.query;

            const result = await NotificationService.getUserNotifications(
                userId,
                { page, limit, unreadOnly }
            );

            res.json({ success: true, data: result });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }

    async markAsRead(req, res) {
        try {
            const userId = req.user.id;
            const { id } = req.params;

            const notification =
                await NotificationService.markAsRead(id, userId);

            res.json({ success: true, data: notification });
        } catch (err) {
            res.status(404).json({ success: false, message: err.message });
        }
    }

    async markAllAsRead(req, res) {
        try {
            const userId = req.user.id;
            const result =
                await NotificationService.markAllAsRead(userId);

            res.json({ success: true, data: result });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
}

module.exports = new NotificationController();
