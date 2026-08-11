// role pick data from data folder and insert bulk data atonce
require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('./models/Question');
const connectDB = require('./config/db');
const fs = require('fs');

connectDB();

const questions = JSON.parse(fs.readFileSync(`${__dirname}/data/questions.json`, 'utf-8'));

// seeder.js (Updated for Safe Bulk Adding)
const importData = async () => {
  try {
    for (const question of questions) {
      // Upsert: Find by slug. If found, update it. If not found, insert it.
      // This guarantees no duplicates and NO data deletion!
      await Question.findOneAndUpdate({ slug: question.slug }, question, { upsert: true });
    }
    console.log('Bulk Import Completed Safely!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

importData();