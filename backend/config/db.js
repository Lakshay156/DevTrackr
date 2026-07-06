// config/db.js
// This file handles the MongoDB database connection using Mongoose

const mongoose = require('mongoose');

// connectDB - Connects to MongoDB using the URI stored in environment variables
const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB with the URI from .env
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log success message with the host name
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log the error and exit the process if connection fails
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit with failure
  }
};

module.exports = connectDB;
