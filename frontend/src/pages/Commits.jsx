import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios.js';
import TopNav from '../components/TopNav.jsx';
import CommitChart from '../components/CommitChart.jsx';
import { GitCommit, Folder, ChevronDown, Loader2, RefreshCw } from 'lucide-react';

const Commits = () => {
  const [insights, setInsights] = useState([]);
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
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
        setError('Failed to load commit data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  const handleSync = async () => {
    if (!selectedInsight) return;
    try {
      setSyncing(true);
      const [owner, repo] = selectedInsight.repoName.split('/');
      const response = await axiosInstance.post('/github/analyze', { owner, repo });
      
      const updatedInsight = response.data.insight;
      setSelectedInsight(updatedInsight);
      setInsights(insights.map(i => i._id === updatedInsight._id ? updatedInsight : i));
    } catch (err) {
      alert('Failed to sync repository data.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col font-sans text-white">
      <TopNav />
      <div className="flex flex-1 justify-center overflow-y-auto">
        <main className="w-full max-w-[1200px] p-6 lg:p-10 animate-fade-in flex flex-col">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center border-[0.5px] border-brand/20">
                  <GitCommit size={20} className="text-brand" />
                </div>
                <h1 className="font-display text-[32px] font-extrabold tracking-[-1px] text-white">Commits</h1>
              </div>
              <p className="text-[13px] text-white/55">Detailed commit activity and contributor breakdown.</p>
            </div>

            {insights.length > 0 && (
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
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-white/50 text-sm">
              <Loader2 size={24} className="text-brand animate-spin mb-4" />
              Loading commit data...
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-[13px]">
              {error}
            </div>
          ) : insights.length === 0 ? (
            <div className="py-20 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight mb-2">No repositories yet.</h2>
              <p className="text-white/55 text-[13px] mb-6">Connect your GitHub account to see commit history.</p>
              <a href="/connect" className="btn-primary inline-block text-[13px] rounded-lg">Connect GitHub</a>
            </div>
          ) : selectedInsight ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Main Area - Chart */}
              <div className="lg:col-span-2 flex flex-col gap-8">
                <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-6 lg:p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <p className="text-[13px] font-medium text-white/50 mb-1">Total Commits</p>
                      <p className="font-display font-extrabold text-[40px] text-white leading-none">{selectedInsight.totalCommits}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-medium text-white/50 mb-1">Timeframe</p>
                      <p className="font-sans font-semibold text-[15px] text-white">Last 12 Weeks</p>
                    </div>
                  </div>
                  <div className="h-64 relative">
                    {selectedInsight.commitActivity?.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <span className="text-[11px] text-brand bg-brand/10 px-3 py-1 rounded-full border border-brand/20">Sync repository to load graph</span>
                      </div>
                    )}
                    <CommitChart commitActivity={selectedInsight.commitActivity} />
                  </div>
                </div>
              </div>

              {/* Right Sidebar - Contributors */}
              <div className="lg:col-span-1">
                <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-[12px] p-6 h-full">
                  <h3 className="text-[14px] font-medium text-white mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand"></span>
                    Contributor Leaderboard
                  </h3>
                  
                  {selectedInsight.contributors && selectedInsight.contributors.length > 0 ? (
                    <div className="space-y-6">
                      {selectedInsight.contributors.map((c, idx) => {
                        const maxCont = Math.max(...selectedInsight.contributors.map(x => x.contributions));
                        const percent = Math.max(5, (c.contributions / maxCont) * 100);
                        return (
                          <div key={idx} className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[14px] font-medium text-white/90">
                                {idx + 1}. {c.login}
                              </span>
                              <span className="text-[13px] font-bold text-white/70">
                                {c.contributions} <span className="text-[11px] font-normal text-white/40 uppercase tracking-[0.5px]">commits</span>
                              </span>
                            </div>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-brand rounded-full transition-all duration-1000 ease-out" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[13px] text-white/30 text-center py-10">No contributors found.</p>
                  )}
                </div>
              </div>

            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default Commits;
