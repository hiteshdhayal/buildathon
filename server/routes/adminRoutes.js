const express = require('express');
const router = express.Router();
const {
  getPendingProviders, approveProvider, rejectProvider,
  getAllBookings, getAllReviews, getDashboardStats,
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/providers/pending', getPendingProviders);
router.put('/providers/:id/approve', approveProvider);
router.put('/providers/:id/reject', rejectProvider);
router.get('/bookings', getAllBookings);
router.get('/reviews', getAllReviews);

module.exports = router;
