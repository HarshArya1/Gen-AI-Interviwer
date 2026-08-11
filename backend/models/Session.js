// models/Session.js
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    language: {
      type: String,
      required: true,
      enum: ['javascript', 'python', 'cpp','java'],
    },
    submittedCode: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Passed', 'Failed', 'Compilation Error', 'Time Limit Exceeded'],
      default: 'Pending',
    },
    // Metrics to be filled by Judge0 later
    executionTimeMs: {
      type: Number,
      default: null,
    },
    memoryUsedKb: {
      type: Number,
      default: null,
    },
    // Metrics to be filled by Gemini AI later
    aiFeedback: {
      type: String, // Stored in Markdown
      default: null,
    },
    score: {
      type: Number, // AI generated score out of 100 based on Time/Space complexity
      default: null,
    },
  },
  { timestamps: true }
);

// Indexing for performance: We will frequently query "all sessions for a specific user"
sessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Session', sessionSchema);