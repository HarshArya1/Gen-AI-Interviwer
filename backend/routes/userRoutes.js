const express = require('express');
const { getUserAnalytics, getUploadSignature } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All user routes must be protected
router.use(protect);

router.get('/analytics', getUserAnalytics);
router.get('/upload-signature', getUploadSignature);

module.exports = router;