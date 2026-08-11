const express = require('express');
const safetyController = require('../controllers/safety.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/report', safetyController.reportUser);
router.post('/block', safetyController.blockUser);

module.exports = router;
