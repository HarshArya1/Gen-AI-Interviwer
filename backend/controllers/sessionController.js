// controllers/sessionController.js
const Session = require('../models/Session');

// POST /api/sessions
// Called when the user clicks "Run Code" or "Submit"
exports.createSession = async (req, res, next) => {
  try {
    const { questionId, language, submittedCode } = req.body;

    // 1. Create the initial "Pending" session
    const session = await Session.create({
      user: req.user.id, // Comes from our protect middleware!
      question: questionId,
      language,
      submittedCode,
    });

    // NOTE: In Sprint 3, we will trigger Judge0 here.
    // In Sprint 4, we will trigger Gemini AI here.
    // For now, we just acknowledge the submission was saved.

    res.status(201).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/sessions/my-sessions
// Called by the React Profile Dashboard to show analytics
exports.getUserSessions = async (req, res, next) => {
  try {
    // Find all sessions for the logged-in user, populate the question title, sort by newest
    const sessions = await Session.find({ user: req.user.id })
      .populate('question', 'title difficulty category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};