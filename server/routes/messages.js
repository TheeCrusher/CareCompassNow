const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const messagesController = require('../controllers/messagesController');

// Every message route requires authentication — you can't message anyone anonymously.
// router.use(auth) applies the middleware to ALL routes in this file.
router.use(auth);

router.get('/conversations', messagesController.getConversations);
router.post('/conversations', messagesController.startConversation);
router.get('/conversations/:id', messagesController.getMessages);
router.post('/conversations/:id', messagesController.sendMessage);

module.exports = router;
