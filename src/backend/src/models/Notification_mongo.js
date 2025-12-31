const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
    {
        receiver_id: {
            type: Number, // user_id from MySQL
            required: true,
            index: true,
        },

        sender_id: {
            type: Number, // user_id from MySQL
            required: true,
        },

        type: {
            type: String,
            enum: ["LIKE", "COMMENT", "FOLLOW", "MESSAGE"],
            required: true,
        },

        post_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video",
            default: null,
        },

        message: {
            type: String,
            required: true,
        },

        is_read: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Notification", NotificationSchema);
