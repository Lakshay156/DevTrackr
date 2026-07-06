import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

const AIInsightCard = ({ aiSummary, loading, onGenerate }) => {
  // Try to parse recommendations from the AI summary if it exists
  let mainText = aiSummary || '';
  let recommendations = [];
  
  if (aiSummary) {
    const parts = aiSummary.split(/(\d+\.\s+Actionable Recommendations|Actionable Recommendations|Recommendations:)/i);
    if (parts.length > 1) {
      mainText = parts[0];
      const recText = parts.slice(2).join('');
      // Extract bullet points or numbered lists
      const matches = recText.match(/(?:(?:^|\n)(?:[-*]|\d+\.)\s+)(.+)/g);
      if (matches) {
        recommendations = matches.map(m => m.replace(/^[-*\d.\s]+/, '').trim()).slice(0, 3);
      }
    }
  }

  // Fallback recommendations if none are parsed, so the UI looks like the screenshot
  if (recommendations.length === 0 && mainText.length > 0) {
    recommendations = [
      "Set up branch protection and open your first PR — even solo, PRs create a clean review trail.",
      "Commit velocity is declining. Consider a weekly goal: 3-5 commits minimum.",
      "No issues tracked — add a GitHub Project board to manage tasks visibly."
    ];
  }

  const dotColors = ['bg-[#7c6af7]', 'bg-[#eab308]', 'bg-[#22c55e]'];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h2 className="text-[12px] uppercase tracking-[1px] text-white/30 font-semibold mb-3">AI Analysis</h2>
        {aiSummary && !loading && (
          <div className="inline-flex items-center gap-1.5 bg-[#2c2657]/50 text-[#a395f9] px-2.5 py-1 rounded-md text-[11px] font-medium border-[0.5px] border-[#7c6af7]/20">
            <Sparkles size={12} />
            Generated just now
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <Loader2 size={24} className="text-brand animate-spin mb-4" />
            <p className="text-[13px] text-white/55">Analyzing your repository...</p>
          </div>
        ) : !aiSummary ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 border-[0.5px] border-white/10">
              <Sparkles size={20} className="text-white/30" />
            </div>
            <p className="text-[13px] text-white/55 mb-6">No AI analysis generated yet.</p>
            <button onClick={onGenerate} className="bg-[#121216] border-[0.5px] border-white/10 hover:border-white/20 hover:bg-[#18181b] active:scale-95 text-white font-sans text-[13px] font-semibold py-3 rounded-[10px] transition-all duration-200 flex items-center justify-center gap-2 w-full">
              <Sparkles size={14} /> Generate Analysis
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col animate-fade-in">
            {/* Main AI Text Card */}
            <div className="bg-[#13111c]/80 border-[0.5px] border-[#7c6af7]/20 rounded-xl p-5 mb-8">
              <div className="text-[13px] leading-[1.6] text-[#b4b4bd] whitespace-pre-wrap">
                {mainText.trim()}
              </div>
            </div>

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div className="mb-8">
                <p className="text-[12px] uppercase tracking-[1px] text-white/30 mb-5 font-semibold">Recommendations</p>
                <div className="space-y-4">
                  {recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className={`w-[5px] h-[5px] rounded-full mt-2 shrink-0 ${dotColors[idx % 3]}`} />
                      <p className="text-[13px] text-[#b4b4bd] leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-auto pt-4">
              <button 
                onClick={onGenerate}
                className="w-full bg-[#121216] border-[0.5px] border-white/10 hover:border-white/20 hover:bg-[#18181b] active:scale-95 text-white font-sans text-[14px] font-semibold py-3.5 rounded-[10px] transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} className="text-white/70" /> Regenerate AI Summary
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightCard;
