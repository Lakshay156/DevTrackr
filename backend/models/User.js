// models/User.js
// Mongoose schema and model for the User collection

const mongoose = require('mongoose');

// Define the structure (schema) of a user document in MongoDB
const userSchema = new mongoose.Schema({
  // User's display name - required field
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },

  // User's email address - must be unique across all users
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },

  // Hashed password - never store plain text passwords
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
  },

  // Optional: GitHub OAuth Personal Access Token (stored after user connects GitHub)
  githubToken: {
    type: String,
    default: null,
  },

  // Optional: GitHub username (stored after user connects GitHub)
  githubUsername: {
    type: String,
    default: null,
  },

  // Timestamp of when the user was created
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Export the model so other files can import and use it
module.exports = mongoose.model('User', userSchema);
