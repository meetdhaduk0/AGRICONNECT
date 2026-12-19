const express = require('express');
const { register, login, getMe, resubmitVerification } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/resubmit-verification', protect, authorize('farmer'), resubmitVerification);

module.exports = router;