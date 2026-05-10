const express = require('express');
const router = express.Router();
const {
  createBooking, getBookings, getBooking,
  confirmBooking, rejectBooking, startBooking,
  completeBooking, cancelBooking, rescheduleBooking,
} = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.use(authMiddleware);

router.post('/', roleMiddleware('customer'), upload.array('images', 5), createBooking);
router.get('/', getBookings);
router.get('/:id', getBooking);

// Provider actions
router.put('/:id/confirm', roleMiddleware('provider'), confirmBooking);
router.put('/:id/reject', roleMiddleware('provider'), rejectBooking);
router.put('/:id/start', roleMiddleware('provider'), startBooking);
router.put('/:id/complete', roleMiddleware('provider'),
  upload.fields([{ name: 'beforeImages', maxCount: 5 }, { name: 'afterImages', maxCount: 5 }]),
  completeBooking
);

// Customer actions
router.put('/:id/cancel', roleMiddleware('customer'), cancelBooking);
router.put('/:id/reschedule', roleMiddleware('customer'), rescheduleBooking);

module.exports = router;
