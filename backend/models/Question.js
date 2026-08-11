// models/Question.js
const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Question title is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String, // e.g., 'two-sum'
      required: true,
      unique: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Arrays', 'Strings', 'Dynamic Programming', 'Trees', 'Graphs'], // Expand as needed
    },
    description: {
      type: String, // Stored as Markdown so React can render it nicely
      required: true,
    },
    starterCode: {
      // Default code injected into Monaco Editor
      javascript: { type: String, default: '' },
      python: { type: String, default: '' },
      cpp: { type: String, default: '' },
      java: { type: String, default: '' }
    },
    testCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
        isHidden: { type: Boolean, default: false }, // Critical for true evaluation
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);