const express = require('express');
const interestController = require('../controllers/interest.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/received', interestController.getReceivedRequests);
router.get('/sent', interestController.getSentRequests);
router.patch('/:id/accept', interestController.acceptRequest);
router.patch('/:id/reject', interestController.rejectRequest);

module.exports = router;
