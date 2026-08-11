// config/redis.js
const { Redis } = require('ioredis');
require('dotenv').config();

// Initialize the Redis client using the secure URL
const redisClient = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null, // Required for BullMQ later
  retryStrategy(times) {
    // Reconnect strategy if the connection drops
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redisClient.on('connect', () => {
  console.log('Redis Connected Successfully via Upstash');
});

redisClient.on('error', (err) => {
  console.error('Redis Connection Error:', err);
});

module.exports = redisClient;