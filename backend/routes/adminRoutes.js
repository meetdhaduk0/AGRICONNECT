const express = require('express');
const { listFarmers, verifyFarmer, rejectFarmer } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Every route in this file is admin only
router.use(protect, authorize('admin'));

router.get('/farmers', listFarmers);
router.patch('/farmers/:id/verify', verifyFarmer);
router.patch('/farmers/:id/reject', rejectFarmer);

module.exports = router;