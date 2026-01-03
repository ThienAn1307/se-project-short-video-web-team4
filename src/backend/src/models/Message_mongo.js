const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    // sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sender: { type: Number, required: true, index: true },
    text: { type: String, default: '' },
    attachments: [{ type: String }], // URLs
    // readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    readBy: [{ type: Number}],
    createdAt: { type: Date, default: Date.now }
});

MessageSchema.index({ conversation: 1, createdAt: -1 });

module.exports = mongoose.model('Message', MessageSchema);
