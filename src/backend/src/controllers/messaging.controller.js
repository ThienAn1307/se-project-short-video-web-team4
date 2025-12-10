const messagingService = require('../services/messaging.service');

exports.createOrGetConversation = async (req, res) => {
    const { participantIds } = req.body; // array of userId strings
    if (!Array.isArray(participantIds) || participantIds.length < 2) {
        return res.status(400).json({ error: 'participantIds must be array of >=2 user ids' });
    }
    // ensure requester is included
    if (!participantIds.includes(req.user.id)) participantIds.push(req.user.id);

    const conv = await messagingService.findOrCreateConversation(participantIds);
    res.json(conv);
};

exports.listConversations = async (req, res) => {
    const { limit = 20, cursor } = req.query;
    const convs = await messagingService.getConversationsForUser(req.user.id, Number(limit), cursor || null);
    res.json(convs);
};

exports.getMessages = async (req, res) => {
    const { conversationId } = req.params;
    const { limit = 50, cursor } = req.query;
    const msgs = await messagingService.getMessages(conversationId, Number(limit), cursor || null);
    res.json(msgs);
};

exports.sendMessage = async (req, res) => {
    const { conversationId } = req.params;
    const { text, attachments } = req.body;
    const message = await messagingService.sendMessage(conversationId, req.user.id, { text, attachments: attachments || [] });
    res.status(201).json(message);
};

exports.markRead = async (req, res) => {
    const { conversationId } = req.params;
    await messagingService.markMessagesRead(conversationId, req.user.id);
    res.json({ success: true });
};
