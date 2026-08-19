// controllers/sessionController.js
const Session = require('../models/Session');
const Question = require('../models/Question');
const { executeBatchSubmissions } = require('../services/judge0Service');

// POST /api/sessions
// Called when the user clicks "Run Code" or "Submit"
exports.createSession = async (req, res, next) => {
  try {
    const { questionId, language, submittedCode } = req.body;

    // 1. Fetch the target coding challenge test cases
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Coding challenge not found' });
    }

    // 2. Submit all test cases in batch to Judge0 and poll for execution results
    const results = await executeBatchSubmissions(submittedCode, language, question.testCases);

    // 3. Compute final evaluation status and performance stats
    let finalStatus = 'Passed';
    let maxTimeMs = 0;
    let maxMemoryKb = 0;

    const compileErr = results.find((r) => r.statusId === 11 || r.compileOutput);
    const tleErr = results.find((r) => r.statusId === 5);
    const hasFailed = results.some((r) => !r.passed);

    if (compileErr) {
      finalStatus = 'Compilation Error';
    } else if (tleErr) {
      finalStatus = 'Time Limit Exceeded';
    } else if (hasFailed) {
      finalStatus = 'Failed';
    }

    results.forEach((r) => {
      if (r.executionTimeMs > maxTimeMs) maxTimeMs = r.executionTimeMs;
      if (r.memoryUsedKb > maxMemoryKb) maxMemoryKb = r.memoryUsedKb;
    });

    // 4. Create and save the completed session in MongoDB
    const session = await Session.create({
      user: req.user.id,
      question: questionId,
      language,
      submittedCode,
      status: finalStatus,
      executionTimeMs: maxTimeMs,
      memoryUsedKb: maxMemoryKb,
    });

    // Return session status alongside detailed test cases reports
    res.status(201).json({
      success: true,
      data: session,
      testCasesResults: results,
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