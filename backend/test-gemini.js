const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: 'AIzaSyD7D28UzOA7twqyM5LvSODNmSTQJ8bifOw' });

async function test() {
    const prompt = `
You are a software engineering productivity analyst. Analyze this GitHub repository data and provide a detailed response with:

1. **Overall Productivity & Commit Trends** (1 paragraph): Comment on commit frequency, recent activity, and what it suggests about team velocity.

2. **Contributor Activity** (1 paragraph): Identify top contributors, highlight any inactive members (low contribution counts), and assess team balance.

3. **Sprint Health** (1 paragraph): Based on open PRs, closed PRs, and open issues, assess whether the team is shipping fast or accumulating technical debt.

4. **3 Actionable Recommendations**: Specific, practical steps the team can take to improve productivity.

Repository Data:
{}

Keep the response professional, data-driven, and concise.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
                maxOutputTokens: 800,
            }
        });
        console.log("RESPONSE SUCCESS:");
        console.log(response.text);
    } catch(err) {
        console.error("ERROR:", err);
    }
}
test();
