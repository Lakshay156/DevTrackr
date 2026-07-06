// routes/githubRoutes.js
// Defines all GitHub integration API endpoints
// All routes are protected and require a valid JWT token

const express = require('express');
const router = express.Router();
const { connectGitHub, analyzeRepo, getInsights, getUserRepos, disconnectGitHub } = require('../controllers/githubController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/github/connect - Save GitHub token and username to user's profile
router.post('/connect', protect, connectGitHub);

// POST /api/github/disconnect - Remove GitHub token and username from user's profile
router.post('/disconnect', protect, disconnectGitHub);

// POST /api/github/analyze - Fetch and analyze a GitHub repository
router.post('/analyze', protect, analyzeRepo);

// GET /api/github/insights - Get all saved repo insights for the logged-in user
router.get('/insights', protect, getInsights);

// GET /api/github/user-repos - Get all repositories for the logged-in user
router.get('/user-repos', protect, getUserRepos);

module.exports = router;
