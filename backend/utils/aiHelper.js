// utils/aiHelper.js
// Helper function to generate AI-powered insights using the Google Gemini API

const { GoogleGenAI } = require('@google/genai');

// Initialize the Gemini client using the API key from .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// generateInsight - Sends repository data to Gemini and returns a productivity analysis
// Takes a repoData object and returns a string with AI-generated insights
const generateInsight = async (repoData) => {
  try {
    // Build the prompt that instructs the AI what to analyze
    const prompt = `
You are a software engineering productivity analyst. Analyze this GitHub repository data and provide a detailed response with:

1. **Overall Productivity & Commit Trends** (1 paragraph): Comment on commit frequency, recent activity, and what it suggests about team velocity.

2. **Contributor Activity** (1 paragraph): Identify top contributors, highlight any inactive members (low contribution counts), and assess team balance.

3. **Sprint Health** (1 paragraph): Based on open PRs, closed PRs, and open issues, assess whether the team is shipping fast or accumulating technical debt.

4. **3 Actionable Recommendations**: Specific, practical steps the team can take to improve productivity.

Repository Data:
${JSON.stringify(repoData, null, 2)}

Keep the response professional, data-driven, and concise.`;

    // Call the Gemini Generate Content API
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    // Extract the text response from the API response object
    const aiResponse = response.text;
    return aiResponse;
  } catch (error) {
    // If the API call fails (e.g., invalid key, rate limit), return a fallback message
    console.error('Gemini API error:', error.message);
    return 'AI analysis is currently unavailable. Please check your Gemini API key configuration and try again. In the meantime, review your commit frequency, PR merge rate, and issue backlog manually for productivity insights.';
  }
};

module.exports = { generateInsight };
