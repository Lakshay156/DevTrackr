// routes/authRoutes.js
// Defines all authentication-related API endpoints

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/auth/register - Create a new user account
router.post('/register', register);

// POST /api/auth/login - Login with email and password
router.post('/login', login);

// GET /api/auth/me - Get current logged-in user's profile (requires auth token)
router.get('/me', protect, getMe);

module.exports = router;
