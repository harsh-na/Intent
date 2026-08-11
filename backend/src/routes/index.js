const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const intentRoutes = require('./intent.routes');
const interestRoutes = require('./interest.routes');
const notificationRoutes = require('./notification.routes');
const safetyRoutes = require('./safety.routes');
const chatRoutes = require('./chat.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/intents', intentRoutes);
router.use('/interests', interestRoutes);
router.use('/notifications', notificationRoutes);
router.use('/chats', chatRoutes);
router.use('/', safetyRoutes);

module.exports = router;
