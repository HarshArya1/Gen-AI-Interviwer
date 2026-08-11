// controllers/questionController.js
const Question = require('../models/Question');
const redisClient = require('../config/redis');

// GET /api/questions
exports.getQuestions = async (req, res, next) => {
  try {
    // 1. Check Redis Cache
    const cachedQuestions = await redisClient.get('all_questions');
    if (cachedQuestions) {
      return res.status(200).json({ success: true, source: 'redis', data: JSON.parse(cachedQuestions) });
    }

    // 2. If not in cache, query MongoDB (Exclude hidden test cases so users can't cheat)
    const questions = await Question.find().select('-testCases.isHidden');

    // 3. Save to Redis Cache for 1 hour (3600 seconds)
    await redisClient.setex('all_questions', 3600, JSON.stringify(questions));

    res.status(200).json({ success: true, source: 'mongodb', data: questions });
  } catch (error) {
    next(error);
  }
};

// GET /api/questions/:slug
exports.getQuestionBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const cachedQuestion = await redisClient.get(`question_${slug}`);
    if (cachedQuestion) {
      return res.status(200).json({ success: true, source: 'redis', data: JSON.parse(cachedQuestion) });
    }

    const question = await Question.findOne({ slug });
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    await redisClient.setex(`question_${slug}`, 3600, JSON.stringify(question));

    res.status(200).json({ success: true, source: 'mongodb', data: question });
  } catch (error) {
    next(error);
  }
};

// POST /api/questions (Admin Only)
exports.createQuestion = async (req, res, next) => {
  try {
    // 1. Create the question in MongoDB
    const question = await Question.create(req.body);

    // 2. CACHE INVALIDATION: The list of questions has changed!
    // We must delete the old cache so the next user gets the updated list.
    await redisClient.del('all_questions');

    res.status(201).json({
      success: true,
      message: 'Question created and cache cleared',
      data: question
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/questions/:id (Admin Only)
exports.deleteQuestion = async (req, res, next) => {
  try {
    const questionId = req.params.id;

    // 1. Find the question first so we can get its slug
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // 2. Delete it from MongoDB
    await Question.findByIdAndDelete(questionId);

    // 3. CACHE INVALIDATION: Delete the main list AND the specific question cache
    await redisClient.del('all_questions');
    await redisClient.del(`question_${question.slug}`);

    res.status(200).json({ 
      success: true, 
      message: 'Question deleted and cache cleared' 
    });
  } catch (error) {
    next(error);
  }
};