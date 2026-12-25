const express = require('express');
const { browseProducts } = require('../controllers/marketController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, authorize('customer', 'retailer'), browseProducts);

module.exports = router;