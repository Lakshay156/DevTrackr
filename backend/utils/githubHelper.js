// utils/githubHelper.js
// Helper functions that make HTTP requests to the GitHub REST API v3
// All functions accept a token to authenticate the request

const axios = require('axios');

// Base URL for all GitHub API calls
const GITHUB_API_BASE = 'https://api.github.com';

// buildHeaders - Creates the authorization headers for GitHub API requests
// This allows authenticated requests with higher rate limits
const buildHeaders = (token) => {
  const headers = { Accept: 'application/vnd.github.v3+json' };
  if (token) {
    headers.Authorization = `token ${token}`;
  }
  return headers;
};

// getRepoInfo - Fetches basic metadata about a repository
// Returns: { name, description, html_url, stargazers_count, forks_count, language, ... }
const getRepoInfo = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}`,
    { headers: buildHeaders(token) }
  );
  return response.data;
};

// getCommits - Fetches the last 30 commits of a repository
// Returns: array of commit objects with author info, message, and date
const getCommits = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/commits`,
    {
      headers: buildHeaders(token),
      params: { per_page: 30 }, // Limit to last 30 commits
    }
  );
  return response.data;
};

// getPullRequests - Fetches pull requests from a repository
// state: 'open', 'closed', or 'all' (default: 'all')
// Returns: array of PR objects
const getPullRequests = async (owner, repo, token, state = 'all') => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls`,
    {
      headers: buildHeaders(token),
      params: { state, per_page: 100 }, // Fetch up to 100 PRs
    }
  );
  return response.data;
};

// getIssues - Fetches open issues from a repository
// Note: GitHub includes PRs in issues endpoint; filter them out if needed
// Returns: array of issue objects
const getIssues = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/issues`,
    {
      headers: buildHeaders(token),
      params: { state: 'open', per_page: 100 },
    }
  );
  // Filter out pull requests (GitHub returns PRs in the issues endpoint too)
  return response.data.filter((issue) => !issue.pull_request);
};

// getContributors - Fetches the list of contributors to a repository
// Returns: array of { login, contributions, avatar_url, ... }
const getContributors = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/contributors`,
    {
      headers: buildHeaders(token),
      params: { per_page: 20 }, // Top 20 contributors
    }
  );
  return response.data;
};

// getCommitActivity - Fetches weekly commit statistics for the last year
// Returns: array of 52 weekly stats objects with { week (timestamp), total, days }
// GitHub may return 202 (computing) - we handle that gracefully
const getCommitActivity = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/stats/commit_activity`,
    { headers: buildHeaders(token) }
  );
  // If GitHub is still computing stats (202), return empty array
  if (response.status === 202 || !response.data) {
    return [];
  }
  return response.data;
};

// getLanguages - Fetches programming languages used in a repository
// Returns: an object mapping language names to number of bytes (e.g. { JavaScript: 50000, HTML: 200 })
const getLanguages = async (owner, repo, token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/languages`,
    { headers: buildHeaders(token) }
  );
  return response.data;
};

// getUserRepos - Fetches all repositories the user has access to
const getUserRepos = async (token) => {
  const response = await axios.get(
    `${GITHUB_API_BASE}/user/repos`,
    {
      headers: buildHeaders(token),
      params: { sort: 'updated', per_page: 100 },
    }
  );
  return response.data;
};

module.exports = {
  getRepoInfo,
  getCommits,
  getPullRequests,
  getIssues,
  getContributors,
  getCommitActivity,
  getLanguages,
  getUserRepos,
};
