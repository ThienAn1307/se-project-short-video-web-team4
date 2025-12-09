const router = require('express').Router();
const messagingCtrl = require('../controllers/messaging.controller');
const auth = require('../middlewares/auth.middleware');

router.post('/conversations', auth, messagingCtrl.createOrGetConversation);
router.get('/conversations', auth, messagingCtrl.listConversations);

router.get('/conversations/:conversationId/messages', auth, messagingCtrl.getMessages);
router.post('/conversations/:conversationId/messages', auth, messagingCtrl.sendMessage);
router.post('/conversations/:conversationId/read', auth, messagingCtrl.markRead);

module.exports = router;
