const express = require('express');
const router = express.Router();
const { createReview, getProviderReviews, moderateReview } = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/', authMiddleware, roleMiddleware('customer'), createReview);
router.get('/provider/:providerId', getProviderReviews);
router.put('/:id/moderate', authMiddleware, roleMiddleware('admin'), moderateReview);

module.exports = router;
