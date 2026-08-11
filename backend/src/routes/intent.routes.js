const express = require('express');
const intentController = require('../controllers/intent.controller');
const interestController = require('../controllers/interest.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const { createIntentSchema, updateIntentSchema } = require('../validators/intent.validator');

const router = express.Router();

// Enforce authentication on all routes
router.use(protect);

router.post('/', validate(createIntentSchema), intentController.createIntent);
router.get('/my', intentController.getMyIntents);
router.get('/', intentController.getNearbyIntents);
router.put('/:id', validate(updateIntentSchema), intentController.updateIntent);
router.delete('/:id', intentController.deleteIntent);
router.patch('/:id/complete', intentController.completeIntent);
router.post('/:id/interested', interestController.createRequest);

module.exports = router;
