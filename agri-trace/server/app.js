const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

if (!process.env.MONGO_URI) {
  console.error('ERROR: MONGO_URI not set in .env file. Please configure your MongoDB connection string in agri-trace/server/.env and restart the server.');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Mongo connected'))
  .catch(err => console.log(err));


// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/batches', require('./routes/batches'));
app.use('/api/track', require('./routes/track'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/otp', require('./routes/otp'));
app.use('/api/ai', require('./routes/ai')); // Proxy

module.exports = app;
