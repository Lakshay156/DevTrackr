// controllers/aiController.js
// Handles generating AI-powered summaries for analyzed repositories

const RepoInsight = require('../models/RepoInsight');
const { generateInsight } = require('../utils/aiHelper');

// generateSummary - Fetches a RepoInsight by ID, generates an AI summary, and saves it
// POST /api/ai/summary/:id (protected)
// Params: id - the MongoDB _id of the RepoInsight document
const generateSummary = async (req, res) => {
  try {
    const { id } = req.params;

    // Step 1: Find the RepoInsight document by its ID
    const insight = await RepoInsight.findById(id);

    // If not found, return 404
    if (!insight) {
      return res.status(404).json({ message: 'Repository insight not found' });
    }

    // Step 2: Security check - make sure this insight belongs to the logged-in user
    if (insight.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this insight' });
    }

    // Step 3: Prepare the repo data object to send to the AI
    const repoData = {
      repoName: insight.repoName,
      totalCommits: insight.totalCommits,
      openPRs: insight.openPRs,
      closedPRs: insight.closedPRs,
      openIssues: insight.openIssues,
      contributors: insight.contributors,
      commitActivity: insight.commitActivity,
    };

    // Step 4: Call the AI helper to generate a text summary
    const aiSummary = await generateInsight(repoData);

    // Step 5: Save the AI summary back into the RepoInsight document
    insight.aiSummary = aiSummary;
    await insight.save();

    // Return the updated insight with the new AI summary
    res.status(200).json({
      message: 'AI summary generated successfully!',
      insight,
    });
  } catch (error) {
    console.error('GenerateSummary error:', error.message);
    res.status(500).json({ message: 'Server error generating AI summary' });
  }
};

module.exports = { generateSummary };
