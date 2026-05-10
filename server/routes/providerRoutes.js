const express = require('express');
const router = express.Router();
const { getProviders, getProvider, updateProfile, toggleAvailability } = require('../controllers/providerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getProviders);
router.get('/:id', getProvider);
router.put('/profile', authMiddleware, roleMiddleware('provider'),
  upload.fields([{ name: 'profileImage', maxCount: 1 }, { name: 'portfolioImages', maxCount: 10 }]),
  updateProfile
);
router.put('/availability', authMiddleware, roleMiddleware('provider'), toggleAvailability);

module.exports = router;
