// controllers/authController.js
// Handles user registration, login, and fetching logged-in user info

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// generateToken - Creates a signed JWT token with user ID as payload
// The token expires in 7 days as configured
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },             // Payload: store user's ID
    process.env.JWT_SECRET,     // Secret key from .env
    { expiresIn: '7d' }         // Token expires in 7 days
  );
};

// register - Creates a new user account
// POST /api/auth/register
// Body: { name, email, password }
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate that all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if a user with the same email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash the password with bcrypt (10 salt rounds = secure but not too slow)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create and save the new user with hashed password
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generate a JWT token for immediate login after registration
    const token = generateToken(user._id);

    // Return the user data (excluding password) and token
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// login - Authenticates an existing user
// POST /api/auth/login
// Body: { email, password }
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate that both fields are provided
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find the user by email in the database
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare the provided password with the stored hashed password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate a JWT token for the authenticated user
    const token = generateToken(user._id);

    // Return user data and token
    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// getMe - Returns the currently logged-in user's profile data
// GET /api/auth/me (protected route - requires valid JWT)
const getMe = async (req, res) => {
  try {
    // req.user is set by the authMiddleware after verifying the token
    res.status(200).json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        githubUsername: req.user.githubUsername,
      },
    });
  } catch (error) {
    console.error('GetMe error:', error.message);
    res.status(500).json({ message: 'Server error fetching user data' });
  }
};

module.exports = { register, login, getMe };
