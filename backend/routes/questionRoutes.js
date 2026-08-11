const express = require('express');
const { getQuestions, getQuestionBySlug, createQuestion, deleteQuestion } = require('../controllers/questionController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Public/User routes
router.get('/', protect, getQuestions);
router.get('/:slug', protect, getQuestionBySlug);

// Admin route - Notice the chain of middlewares!
router.post('/create', protect, restrictTo('admin'), createQuestion);
// Admin Route: Delete by MongoDB _id
router.delete('/:id', protect, restrictTo('admin'), deleteQuestion);

module.exports = router;