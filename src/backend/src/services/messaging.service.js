const Conversation = require('../models/Conversation_mongo');
const Message = require('../models/Message_mongo');
const mongoose = require('mongoose');

exports.findOrCreateConversation = async (participantIds = []) => {
    if (participantIds.length === 2) {
        const conv = await Conversation.findOne({
            isGroup: false,
            participants: { $size: 2, $all: participantIds }
        });
        if (conv) return conv;
    }

    const conversation = await Conversation.create({ participants: participantIds, lastMessageAt: new Date() });
    return conversation;
};

exports.getConversationsForUser = async (userId, limit = 20, cursor = null) => {
    const query = { participants: userId };
    if (cursor) query.lastMessageAt = { $lt: new Date(cursor) };
    return Conversation.find(query)
        .sort({ lastMessageAt: -1 })
        .limit(limit)
        .populate('participants', 'username avatarUrl');
};

exports.getMessages = async (conversationId, limit = 50, cursor = null) => {
    const query = { conversation: conversationId };
    if (cursor) query.createdAt = { $lt: new Date(cursor) };

    return Message.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('sender', 'username avatarUrl');
};

// exports.sendMessage = async (conversationId, senderId, { text = '', attachments = [] }) => {
//     const session = await mongoose.startSession();
//     try {
//         session.startTransaction();
//         const message = await Message.create([{
//             conversation: conversationId,
//             sender: senderId,
//             text,
//             attachments,
//             createdAt: new Date()
//         }], { session });

//         // Update conversation lastMessageAt
//         await Conversation.updateOne({ _id: conversationId }, { $set: { lastMessageAt: new Date() } }, { session });

//         await session.commitTransaction();
//         session.endSession();
//         // message is array returned by create with session
//         return message[0];
//     } catch (err) {
//         await session.abortTransaction();
//         session.endSession();
//         throw err;
//     }
// };

exports.sendMessage = async (conversationId, senderId, { text, attachments }) => {
    const message = new Message({
        conversation: conversationId,
        sender: senderId,
        text,
        attachments,
        readBy: [senderId] 
    });

    await message.save(); 

    await Conversation.findByIdAndUpdate(conversationId, {
        lastMessageAt: new Date(),
        lastMessage: {
            text: text || (attachments.length ? 'Đã gửi file đính kèm' : ''),
            sender: senderId,
            readBy: [senderId],
            createdAt: new Date()
        }
    });

    return message;
};

exports.markMessagesRead = async (conversationId, userId) => {
    await Message.updateMany(
        { conversation: conversationId, readBy: { $ne: userId } },
        { $addToSet: { readBy: userId } }
    );

    await Conversation.updateOne(
        { _id: conversationId, "lastMessage.readBy": { $ne: userId } },
        { $addToSet: { "lastMessage.readBy": userId } }
    );
    
    return true;
};
