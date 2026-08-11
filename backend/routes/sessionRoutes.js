// routes/sessionRoutes.js
const express = require('express');
const { createSession, getUserSessions } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All session routes require the user to be logged in
router.use(protect); // This applies 'protect' to ALL routes below it

router.post('/', createSession);
router.get('/my-sessions', getUserSessions);

module.exports = router;