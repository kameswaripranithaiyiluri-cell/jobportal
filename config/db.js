const mongoose = require('mongoose');
const { setDbStatus } = require('./mockData');

// Disable mongoose buffering so operations fail immediately when not connected
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    setDbStatus(true);
    return true;
  } catch (error) {
    console.warn(`⚠ MongoDB not available: ${error.message}`);
    console.warn('⚠ App will run with limited functionality (frontend only)');
    setDbStatus(false);
    return false;
  }
};

module.exports = connectDB;
