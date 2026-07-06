// middleware/authMiddleware.js
// This middleware protects routes by verifying the user's JWT token

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// protect - Middleware function to verify JWT and attach user to request
const protect = async (req, res, next) => {
  try {
    let token;

    // Step 1: Check if the Authorization header exists and starts with "Bearer"
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Step 2: Extract the token part (everything after "Bearer ")
      token = req.headers.authorization.split(' ')[1];
    }

    // Step 3: If no token was found, return 401 Unauthorized
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    // Step 4: Verify the token using the secret key from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Step 5: Find the user from DB using the ID stored in the token payload
    // We exclude the password field for security
    req.user = await User.findById(decoded.id).select('-password');

    // Step 6: If user no longer exists (e.g., deleted), return 401
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Step 7: Call next() to pass control to the actual route handler
    next();
  } catch (error) {
    // If jwt.verify throws (invalid/expired token), return 401
    console.error('Auth middleware error:', error.message);
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
