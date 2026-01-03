const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
    // participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    participants: [{ type: Number, required: true }],
    lastMessageAt: { type: Date, default: Date.now },
    isGroup: { type: Boolean, default: false },
    lastMessage: {
        text: { type: String, default: '' },
        sender: { type: Number },
        readBy: [{ type: Number }], 
        createdAt: { type: Date }
    },
    createdAt: { type: Date, default: Date.now }
});

ConversationSchema.index({ participants: 1 });
ConversationSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('Conversation', ConversationSchema);
