// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const redisClient = require('./config/redis');
const { errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const cookieParser = require('cookie-parser');
const questionRoutes = require('./routes/questionRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const userRoutes = require('./routes/userRoutes');
// Initialize Express
const app = express();

// Connect to Database
connectDB();
// redisClient();

// Core Middlewares
app.use(express.json()); // Parses incoming JSON payloads
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
})); // Allow frontend communication with cookies
app.use(helmet()); // Secure HTTP headers

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Request logging
}
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
// Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'API is running', timestamp: new Date() });
});
app.use('/api/sessions', sessionRoutes);
app.use('/api/users', userRoutes); // upload sign,user analytics

// Handle Undefined Routes (404)
app.use((req, res, next) => {
  res.status(404);
  const error = new Error(`Not Found - ${req.originalUrl}`);
  next(error);
});
// Global Error Handler (Must be the last middleware)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});