const express = require('express');
const router = express.Router();
const { getServices, getService, createService, updateService, deleteService } = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', authMiddleware, roleMiddleware('provider'), upload.array('images', 5), createService);
router.put('/:id', authMiddleware, roleMiddleware('provider'), upload.array('images', 5), updateService);
router.delete('/:id', authMiddleware, roleMiddleware('provider'), deleteService);

module.exports = router;
