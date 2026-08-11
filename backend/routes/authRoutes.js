// routes/authRoutes.js
const express = require('express');
const { signup, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout); // Sends token to Redis blacklist
router.get('/me', protect, getMe); // React hits this to auto-login

module.exports = router;