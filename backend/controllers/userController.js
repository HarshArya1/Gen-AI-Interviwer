const Session = require('../models/Session');
const User = require('../models/User');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

// GET /api/users/analytics
exports.getUserAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id; // From the protect middleware

    // 1. MongoDB Aggregation Pipeline
    const stats = await Session.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } }, // Find only this user's sessions
      {
        $group: {
          _id: '$status', // Group by 'Passed', 'Failed', etc.
          count: { $sum: 1 }, // Count how many in each group
          avgScore: { $avg: '$score' }, // Average the AI scores for this group
        },
      },
    ]);

    // 2. Format the response for React
    let totalSubmissions = 0;
    let totalPassed = 0;
    
    stats.forEach((stat) => {
      totalSubmissions += stat.count;
      if (stat._id === 'Passed') totalPassed = stat.count;
    });

    const accuracyRate = totalSubmissions > 0 ? ((totalPassed / totalSubmissions) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        stats,
        totalSubmissions,
        accuracyRate: `${accuracyRate}%`,
      },
    });
  } catch (error) {
    next(error);
  }
};
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET /api/users/upload-signature
exports.getUploadSignature = (req, res, next) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    
    // Generate the signature using your secret key
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder: 'avatars' },
      process.env.CLOUDINARY_API_SECRET
    );

    res.status(200).json({
      success: true,
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    next(error);
  }
};