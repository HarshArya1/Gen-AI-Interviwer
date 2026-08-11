// controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const redisClient = require('../config/redis');

// Helper function to generate tokens
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};
// helper function in authController.js
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const options = {
    expires: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days
    httpOnly: true, // Prevents XSS attacks
    secure: process.env.NODE_ENV === 'production', // Use HTTPS in production
    sameSite: 'strict', // Prevents CSRF attacks
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email }
  });
};

exports.signup = async (req, res,next) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password });
    
    const token = generateToken(user._id);
    // res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
    // console.log(error);
  }
};

exports.login = async (req, res,next) => {
  try {
    const { email, password } = req.body;
    
    // 1. Check if email and password exist
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // 2. Find user & explicitly select the password field (since we set select: false in schema)
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    // res.status(200).json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    let token = req.cookies.token; // Read from cookie now!
    
    if (!token) return res.status(200).json({ success: true, message: 'Logged out successfully' });

    // Add to Redis Blacklist (Your logic stays the same!)
    const decoded = jwt.decode(token);
    if (decoded && decoded.exp) {
      const timeToLive = decoded.exp - Math.floor(Date.now() / 1000);
      if (timeToLive > 0) {
        await redisClient.setex(`bl_${token}`, timeToLive, 'blacklisted');
      }
    }

    // Destroy the cookie in the browser
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000), // Expire in 10 seconds
      httpOnly: true,
    });

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// Auto-Login / Verify API (Used by React to check if user is already logged in)
exports.getMe = async (req, res,next) => {
  // req.user is set by the protect middleware (built in the next step)
  const user = await User.findById(req.user.id);
  res.status(200).json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
};

