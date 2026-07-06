// controllers/githubController.js
// Handles connecting GitHub accounts and analyzing repositories

const User = require('../models/User');
const RepoInsight = require('../models/RepoInsight');
const githubHelper = require('../utils/githubHelper');

// connectGitHub - Saves the user's GitHub token and username to their profile
// POST /api/github/connect (protected)
// Body: { githubToken, githubUsername }
const connectGitHub = async (req, res) => {
  try {
    const { githubToken, githubUsername } = req.body;

    // Validate that both fields are provided
    if (!githubToken || !githubUsername) {
      return res.status(400).json({ message: 'GitHub token and username are required' });
    }

    // Update the logged-in user's GitHub credentials in the database
    // req.user._id is set by the authMiddleware
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { githubToken, githubUsername },
      { new: true } // Return the updated document
    ).select('-password');

    res.status(200).json({
      message: 'GitHub account connected successfully!',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        githubUsername: updatedUser.githubUsername,
      },
    });
  } catch (error) {
    console.error('ConnectGitHub error:', error.message);
    res.status(500).json({ message: 'Server error connecting GitHub account' });
  }
};

// analyzeRepo - Fetches GitHub data for a repo and saves it as a RepoInsight
// POST /api/github/analyze (protected)
// Body: { owner, repo }
const analyzeRepo = async (req, res) => {
  try {
    const { owner, repo } = req.body;

    // Validate that owner and repo are provided
    if (!owner || !repo) {
      return res.status(400).json({ message: 'Repository owner and name are required' });
    }

    // Fetch the logged-in user to get their GitHub token
    const user = await User.findById(req.user._id);
    const token = user.githubToken || null;

    // Step 1: Fetch all required data from GitHub API concurrently for speed
    const [repoInfo, commits, pullRequests, issues, contributors, commitActivityRaw, languages] =
      await Promise.all([
        githubHelper.getRepoInfo(owner, repo, token),
        githubHelper.getCommits(owner, repo, token),
        githubHelper.getPullRequests(owner, repo, token, 'all'),
        githubHelper.getIssues(owner, repo, token),
        githubHelper.getContributors(owner, repo, token),
        githubHelper.getCommitActivity(owner, repo, token),
        githubHelper.getLanguages(owner, repo, token),
      ]);

    // Step 2: Process the raw data into clean metrics

    // Count total commits from the fetched list (max 30)
    const totalCommits = commits.length;

    // Separate PRs into open and closed
    const openPRs = pullRequests.filter((pr) => pr.state === 'open').length;
    const closedPRs = pullRequests.filter((pr) => pr.state === 'closed').length;

    // Count open issues (already filtered in githubHelper)
    const openIssues = issues.length;

    // Map contributors to just the fields we need
    const contributorsData = contributors.map((c) => ({
      login: c.login,
      contributions: c.contributions,
    }));

    // Process commit activity: take the last 12 weeks and format for the chart
    let commitActivity = [];
    
    // GitHub's stats API might return 202 (empty) for new/small repos.
    // If it's empty, we manually calculate the last 12 weeks from our 30 fetched commits.
    if (commitActivityRaw && commitActivityRaw.length > 0) {
      const last12Weeks = commitActivityRaw.slice(-12);
      commitActivity = last12Weeks.map((week, index) => ({
        week: `Wk ${index + 1}`,
        count: week.total,
      }));
    } else {
      const now = new Date();
      const weeks = Array(12).fill(0); // weeks[11] is current week, weeks[0] is 11 weeks ago
      
      commits.forEach(c => {
        const dateStr = c.commit?.author?.date || c.commit?.committer?.date;
        if (dateStr) {
          const commitDate = new Date(dateStr);
          const diffTime = Math.abs(now - commitDate);
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          const diffWeeks = Math.floor(diffDays / 7);
          
          if (diffWeeks < 12) {
            weeks[11 - diffWeeks]++;
          }
        }
      });

      commitActivity = weeks.map((count, index) => ({
        week: `Wk ${index + 1}`,
        count: count
      }));
    }

    // Step 3: Save the processed data as a RepoInsight document in MongoDB
    // If an insight already exists for this repo+user, update it; otherwise create new
    const insightData = {
      userId: req.user._id,
      repoName: `${owner}/${repo}`,
      repoUrl: repoInfo.html_url,
      totalCommits,
      openPRs,
      closedPRs,
      openIssues,
      contributors: contributorsData,
      commitActivity,
      languages,
      fetchedAt: new Date(),
    };

    const savedInsight = await RepoInsight.findOneAndUpdate(
      { userId: req.user._id, repoName: `${owner}/${repo}` },
      insightData,
      { new: true, upsert: true } // upsert: create if not exists
    );

    res.status(200).json({
      message: 'Repository analyzed successfully!',
      insight: savedInsight,
    });
  } catch (error) {
    console.error('AnalyzeRepo error:', error.message);
    // Handle specific GitHub API errors
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'Repository not found on GitHub. Check owner and repo name.' });
    }
    if (error.response?.status === 401) {
      return res.status(401).json({ message: 'Invalid GitHub token. Please reconnect your GitHub account.' });
    }
    res.status(500).json({ message: 'Server error analyzing repository' });
  }
};

// getInsights - Returns all RepoInsights belonging to the logged-in user
// GET /api/github/insights (protected)
const getInsights = async (req, res) => {
  try {
    // Find all insights that belong to the current user
    const insights = await RepoInsight.find({ userId: req.user._id }).sort({ fetchedAt: -1 });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.status(200).json({ insights });
  } catch (error) {
    console.error('GetInsights error:', error.message);
    res.status(500).json({ message: 'Server error fetching insights' });
  }
};

// getUserRepos - Returns all GitHub repositories for the connected user
// GET /api/github/user-repos (protected)
const getUserRepos = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.githubToken) {
      return res.status(400).json({ message: 'Please connect your GitHub account first' });
    }

    const repos = await githubHelper.getUserRepos(user.githubToken);
    
    // Format the response to just send what we need
    const formattedRepos = repos.map(r => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      owner: r.owner.login,
      private: r.private
    }));

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.status(200).json({ repos: formattedRepos });
  } catch (error) {
    console.error('GetUserRepos error:', error.message);
    if (error.response?.status === 401) {
      return res.status(401).json({ message: 'Invalid GitHub token. Please reconnect.' });
    }
    res.status(500).json({ message: 'Server error fetching repositories' });
  }
};

// disconnectGitHub - Removes the user's GitHub token and username
// POST /api/github/disconnect (protected)
const disconnectGitHub = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { githubToken: null, githubUsername: null },
      { new: true }
    ).select('-password');

    res.status(200).json({
      message: 'GitHub account disconnected successfully!',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        githubUsername: updatedUser.githubUsername,
      },
    });
  } catch (error) {
    console.error('DisconnectGitHub error:', error.message);
    res.status(500).json({ message: 'Server error disconnecting GitHub account' });
  }
};

module.exports = { connectGitHub, analyzeRepo, getInsights, getUserRepos, disconnectGitHub };
