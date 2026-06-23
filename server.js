const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Disable mongoose buffering so operations fail immediately when DB is not connected
mongoose.set('bufferCommands', false);

// Load env vars
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'frontend')));

// Global error handler for database/API errors
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  if (req.path.startsWith('/api')) {
    return res.status(500).json({ message: 'Server error. Database may not be connected.' });
  }
  next();
});

// Catch-all - serve index.html for all non-API routes
app.use((req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});