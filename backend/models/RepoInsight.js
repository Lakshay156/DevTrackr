// models/RepoInsight.js
// Mongoose schema and model for storing analyzed GitHub repository data

const mongoose = require('mongoose');

// Schema for a single contributor object (nested inside RepoInsight)
const contributorSchema = new mongoose.Schema({
  login: String,        // GitHub username of the contributor
  contributions: Number, // Number of commits they've made
});

// Schema for weekly commit activity (nested inside RepoInsight)
const commitActivitySchema = new mongoose.Schema({
  week: String,  // Week identifier (e.g., "Wk 1", "Wk 2")
  count: Number, // Number of commits in that week
});

// Main schema for storing all analyzed data about a GitHub repository
const repoInsightSchema = new mongoose.Schema({
  // Reference to the User who analyzed this repo
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // Name of the repository (e.g., "react")
  repoName: {
    type: String,
    required: true,
  },

  // Full GitHub URL of the repository
  repoUrl: {
    type: String,
    required: true,
  },

  // Total number of commits (from last 30 fetched)
  totalCommits: {
    type: Number,
    default: 0,
  },

  // Number of currently open Pull Requests
  openPRs: {
    type: Number,
    default: 0,
  },

  // Number of closed/merged Pull Requests
  closedPRs: {
    type: Number,
    default: 0,
  },

  // Number of currently open Issues
  openIssues: {
    type: Number,
    default: 0,
  },

  // AI-generated text summary of the repository health
  aiSummary: {
    type: String,
    default: '',
  },

  // Array of top contributors with their commit counts
  contributors: [contributorSchema],

  // Array of weekly commit counts for the chart (last 12 weeks)
  commitActivity: [commitActivitySchema],

  // Timestamp of when this data was fetched from GitHub
  fetchedAt: {
    type: Date,
    default: Date.now,
  },

  // Map of programming languages to their byte count (e.g. { JavaScript: 50000, HTML: 200 })
  languages: {
    type: Map,
    of: Number,
    default: {},
  },
});

module.exports = mongoose.model('RepoInsight', repoInsightSchema);
