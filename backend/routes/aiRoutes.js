// routes/aiRoutes.js
// Defines all AI-related API endpoints
// All routes are protected and require a valid JWT token

const express = require('express');
const router = express.Router();
const { generateSummary } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/ai/summary/:id - Generate an AI summary for a RepoInsight by its ID
router.post('/summary/:id', protect, generateSummary);

module.exports = router;
