// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios.js';
import TopNav from '../components/TopNav.jsx';
import CommitChart from '../components/CommitChart.jsx';
import AIInsightCard from '../components/AIInsightCard.jsx';
import { Folder, ChevronDown, RefreshCw, Plus } from 'lucide-react';

const languageColors = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Java: '#b07219',
  Go: '#00ADD8', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600', Ruby: '#701516',
  PHP: '#4F5D95', HTML: '#e34c26', CSS: '#563d7c', Rust: '#dea584', Swift: '#F05138',
  Kotlin: '#A97BFF', Dart: '#00B4AB'
};

const Dashboard = () => {
  const [insights, setInsights] = useState([]);
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/github/insights');
      const fetchedInsights = response.data.insights;
      setInsights(fetchedInsights);
      if (fetchedInsights.length > 0) {
        setSelectedInsight(fetchedInsights[0]);
      }
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleSync = async () => {
    if (!selectedInsight) return;
    try {
      setSyncing(true);
      const [owner, repo] = selectedInsight.repoName.split('/');
      const response = await axiosInstance.post('/github/analyze', { owner, repo });
      
      // Update the local state with the newly synced insight
      const updatedInsight = response.data.insight;
      setSelectedInsight(updatedInsight);
      setInsights(insights.map(i => i._id === updatedInsight._id ? updatedInsight : i));
    } catch (err) {
      alert('Failed to sync repository data.');
    } finally {
      setSyncing(false);
    }
  };

  const generateAIInsight = async () => {
    if (!selectedInsight) return;
    try {
      setAiLoading(true);
      const response = await axiosInstance.post(`/ai/summary/${selectedInsight._id}`);
      setSelectedInsight(response.data.insight);
      setInsights(insights.map(i => i._id === response.data.insight._id ? response.data.insight : i));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate AI insight');
    } finally {
      setAiLoading(false);
    }
  };

  const renderLanguages = () => {
    if (!selectedInsight?.languages || Object.keys(selectedInsight.languages).length === 0) return null;
    const langs = selectedInsight.languages;
    const totalBytes = Object.values(langs).reduce((a, b) => a + b, 0);
    const sortedLangs = Object.entries(langs).sort((a, b) => b[1] - a[1]);

    return (
      <div className="mt-4">
        <div className="flex w-full h-2 rounded-full overflow-hidden mb-3">
          {sortedLangs.map(([lang, bytes]) => {
            const percent = (bytes / totalBytes) * 100;
            const color = languageColors[lang] || '#8b949e'; // fallback gray
            return (
              <div key={lang} style={{ width: `${percent}%`, backgroundColor: color }} title={`${lang} ${percent.toFixed(1)}%`} />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4">
          {sortedLangs.map(([lang, bytes]) => {
            const percent = (bytes / totalBytes) * 100;
            const color = languageColors[lang] || '#8b949e';
            return (
              <div key={lang} className="flex items-center gap-1.5 text-[12px] text-white/60 font-medium">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
                {lang} <span className="text-white/30">{percent.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col font-sans text-white">
      <TopNav />
      
      <div className="flex flex-1 justify-center overflow-y-auto">
        <main className="w-full max-w-[1200px] animate-fade-in flex flex-col lg:flex-row">
          
          {loading ? (
            <div className="flex items-center justify-center w-full h-64 text-white/50 text-sm">
              Loading your dashboard...
            </div>
          ) : error ? (
            <div className="w-full p-10">
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-[13px]">
                {error}
              </div>
            </div>
          ) : insights.length === 0 ? (
            <div className="py-20 text-center w-full">
              <h2 className="font-display text-2xl font-bold tracking-tight mb-2">No repositories yet.</h2>
              <p className="text-white/55 text-[13px] mb-6">Connect your GitHub account or manually analyze a public repository to get started.</p>
              <div className="flex items-center justify-center gap-4">
                <a href="/connect" className="btn-primary inline-block text-[13px] rounded-lg">Connect GitHub</a>
                <a href="/connect?mode=manual" className="inline-block text-[13px] rounded-lg border-[0.5px] border-white/20 bg-[#121216] px-4 py-2 text-white hover:bg-white/5 transition-all">Enter Manually</a>
              </div>
            </div>
          ) : selectedInsight ? (
            <>
              {/* Left Column (65%) */}
              <div className="w-full lg:w-[65%] p-6 lg:p-10 lg:border-r-[0.5px] lg:border-white/5 flex flex-col gap-8">
                
                {/* Header & Repo Selector */}
                <div className="flex flex-col gap-5">
                  <div>
                    <h1 className="font-display text-[40px] leading-[1.1] font-extrabold tracking-[-1px] text-white">
                      Your repo,<br />analyzed.
                    </h1>
                    <p className="text-[14px] text-white/50 mt-3">AI-powered insights from your GitHub activity</p>
                  </div>

                  {insights.length > 0 && (
                    <div className="flex flex-col gap-4 self-start mt-2 w-full max-w-md">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center bg-[#18181b] border-[0.5px] border-white/5 hover:border-white/10 rounded-full px-4 py-2 gap-3 cursor-pointer transition-all">
                          <Folder size={14} className="text-brand" />
                          <select
                            className="bg-transparent text-[13px] font-medium text-white/80 outline-none appearance-none cursor-pointer pr-4"
                            value={selectedInsight?._id || ''}
                            onChange={(e) => setSelectedInsight(insights.find(i => i._id === e.target.value))}
                          >
                            {insights.map(i => (
                              <option key={i._id} value={i._id} className="bg-[#0a0a0f] text-white">
                                {i.owner} / {i.repoName}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={14} className="text-white/30 pointer-events-none -ml-2" />
                        </div>
                        <button 
                          onClick={handleSync}
                          disabled={syncing}
                          className="w-9 h-9 rounded-full bg-[#18181b] border-[0.5px] border-white/5 flex items-center justify-center text-white/50 hover:text-white hover:border-white/20 transition-all disabled:opacity-50"
                          title="Sync latest GitHub data"
                        >
                          <RefreshCw size={14} className={syncing ? "animate-spin text-brand" : ""} />
                        </button>
                        <a 
                          href="/connect"
                          className="w-9 h-9 rounded-full bg-[#18181b] border-[0.5px] border-white/5 flex items-center justify-center text-white/50 hover:text-white hover:border-white/20 transition-all"
                          title="Analyze new repository"
                        >
                          <Plus size={14} />
                        </a>
                      </div>
                      
                      {renderLanguages()}
                    </div>
                  )}
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-5">
                    <p className="text-[11px] uppercase tracking-[1px] text-white/40 mb-3 font-semibold">Commits</p>
                    <p className="font-display font-extrabold text-[32px] text-white leading-none">{selectedInsight.totalCommits}</p>
                  </div>
                  <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-5">
                    <p className="text-[11px] uppercase tracking-[1px] text-white/40 mb-3 font-semibold">Open PRs</p>
                    <p className="font-display font-extrabold text-[32px] text-[#facc15] leading-none">{selectedInsight.openPRs}</p>
                  </div>
                  <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-5">
                    <p className="text-[11px] uppercase tracking-[1px] text-white/40 mb-3 font-semibold">Issues</p>
                    <p className="font-display font-extrabold text-[32px] text-[#22c55e] leading-none">{selectedInsight.openIssues}</p>
                  </div>
                </div>

                {/* Commit Activity Chart */}
                <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-[13px] font-medium text-white/50">Commit activity — last 12 weeks</p>
                    {selectedInsight.commitActivity?.length === 0 && (
                      <span className="text-[11px] text-brand bg-brand/10 px-2 py-0.5 rounded-sm">Sync to load graph</span>
                    )}
                  </div>
                  <div className="h-40">
                    <CommitChart commitActivity={selectedInsight.commitActivity} />
                  </div>
                </div>

                {/* Top Contributors */}
                <div>
                  <p className="text-[13px] font-medium text-white/50 mb-6">Top contributors</p>
                  {selectedInsight.contributors && selectedInsight.contributors.length > 0 ? (
                    <div className="space-y-4">
                      {selectedInsight.contributors.map((c, idx) => {
                        const maxCont = Math.max(...selectedInsight.contributors.map(x => x.contributions));
                        const percent = Math.max(5, (c.contributions / maxCont) * 100);
                        return (
                          <div key={idx} className="flex items-center gap-4">
                            <span className="text-[13px] font-medium text-white/70 w-28 truncate">
                              {c.login}
                            </span>
                            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-brand rounded-full" style={{ width: `${percent}%` }} />
                            </div>
                            <span className="text-[13px] font-medium text-white/50 w-6 text-right">
                              {c.contributions}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[13px] text-white/30">No contributors found.</p>
                  )}
                </div>

              </div>

              {/* Right Column (35%) */}
              <div className="w-full lg:w-[35%] p-6 lg:p-10 h-full">
                <AIInsightCard 
                  aiSummary={selectedInsight.aiSummary} 
                  loading={aiLoading} 
                  onGenerate={generateAIInsight} 
                />
              </div>
            </>
          ) : null}

        </main>
      </div>
    </div>
  );
};

export default Dashboard;
