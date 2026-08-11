const express = require('express');
const chatController = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/:requestId/messages', chatController.getMessages);
router.post('/:requestId/messages', chatController.sendMessage);

module.exports = router;
