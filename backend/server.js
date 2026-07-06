// server.js
// Main entry point for the DevTrackr backend Express server
// Supports both local development (app.listen) and Vercel serverless (module.exports)

// Load environment variables from .env file before anything else
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import route files
const authRoutes = require('./routes/authRoutes');
const githubRoutes = require('./routes/githubRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Connect to MongoDB database
connectDB();

// Initialize the Express application
const app = express();

// ─── Middleware ──────────────────────────────────────────────────────────────

// Enable CORS - allow requests from any origin so Vercel preview URLs 
// and your custom domain (devtrackrai.vercel.app) all work without errors
app.use(cors({
  origin: function (origin, callback) {
    // Allow any origin
    callback(null, true);
  },
  credentials: true,
}));

// Parse incoming JSON request bodies (e.g., req.body in controllers)
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────

// Authentication routes: /api/auth/register, /api/auth/login, /api/auth/me
app.use('/api/auth', authRoutes);

// GitHub integration routes: /api/github/connect, /api/github/analyze, /api/github/insights
app.use('/api/github', githubRoutes);

// AI routes: /api/ai/summary/:id
app.use('/api/ai', aiRoutes);

// ─── Health Check Route ───────────────────────────────────────────────────────

// Simple endpoint to confirm the server is running
app.get('/', (req, res) => {
  res.json({ message: 'DevTrackr API is running! 🚀' });
});

// ─── Local Development Server ────────────────────────────────────────────────

// Only start the HTTP server when running locally (not on Vercel)
// Vercel handles the server itself and just needs the exported app
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`✅ DevTrackr backend running on http://localhost:${PORT}`);
  });
}

// ─── Export for Vercel Serverless ────────────────────────────────────────────

// Vercel imports this module and handles routing to it as a serverless function
module.exports = app;
