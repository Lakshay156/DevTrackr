// src/pages/GitHubConnect.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axiosInstance from '../api/axios.js';
import TopNav from '../components/TopNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { KeyRound, Search, Loader2 } from 'lucide-react';

const GitHubConnect = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [connectData, setConnectData] = useState({ githubToken: '', githubUsername: '' });
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectSuccess, setConnectSuccess] = useState('');
  const [connectError, setConnectError] = useState('');

  const [analyzeData, setAnalyzeData] = useState({ owner: '', repo: '' });
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');

  const [userRepos, setUserRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);

  const location = useLocation();
  const [inputMode, setInputMode] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get('mode') === 'manual' ? 'manual' : 'select';
  });

  useEffect(() => {
    if (user?.githubUsername) {
      fetchUserRepos();
    }
  }, [user]);

  const fetchUserRepos = async () => {
    try {
      setLoadingRepos(true);
      const response = await axiosInstance.get('/github/user-repos');
      setUserRepos(response.data.repos);
      if (response.data.repos.length > 0) {
        setAnalyzeData({ owner: response.data.repos[0].owner, repo: response.data.repos[0].name });
        setInputMode('select');
      } else {
        setInputMode('manual');
      }
    } catch (err) {
      console.error(err);
      setInputMode('manual');
    } finally {
      setLoadingRepos(false);
    }
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    setConnectLoading(true);
    setConnectSuccess('');
    setConnectError('');

    try {
      const response = await axiosInstance.post('/github/connect', connectData);
      setConnectSuccess(response.data.message);
      setUser(response.data.user);
      setConnectData({ githubToken: '', githubUsername: '' });
      fetchUserRepos(); // fetch right after connecting
    } catch (err) {
      setConnectError(err.response?.data?.message || 'Failed to connect GitHub account.');
    } finally {
      setConnectLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setConnectLoading(true);
    setConnectSuccess('');
    setConnectError('');
    try {
      const response = await axiosInstance.post('/github/disconnect');
      setUser(response.data.user);
      setUserRepos([]);
      setInputMode('manual');
      setConnectSuccess(response.data.message);
    } catch (err) {
      setConnectError('Failed to disconnect GitHub account.');
    } finally {
      setConnectLoading(false);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setAnalyzeLoading(true);
    setAnalyzeError('');

    try {
      await axiosInstance.post('/github/analyze', analyzeData);
      navigate('/dashboard');
    } catch (err) {
      setAnalyzeError(err.response?.data?.message || 'Failed to analyze repository. Check owner/repo name.');
      setAnalyzeLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col font-sans text-white">
      <TopNav />
      <div className="flex flex-1 overflow-y-auto justify-center">
        <main className="w-full max-w-3xl p-10 mt-10 animate-fade-in">
          
          <h1 className="font-display text-[32px] font-extrabold tracking-[-1px] text-white mb-2">Connect your GitHub</h1>
          <p className="text-[13px] text-white/55 mb-12">Link your account to generate AI productivity insights.</p>

          <div className="space-y-16">
            
            {/* Section 1: Connect Token */}
            <section>
              <div className="flex items-center gap-2 mb-6 text-white/90">
                <KeyRound size={16} />
                <h2 className="text-sm font-semibold tracking-wide">Personal Access Token</h2>
              </div>

              {/* Instructions Code Comment */}
              <div className="bg-white/[0.03] border-l-2 border-brand px-4 py-3 mb-6 font-mono text-[12px] text-white/50">
                // 1. Go to GitHub → Settings → Developer settings<br/>
                // 2. Select "Personal access tokens" → "Tokens (classic)"<br/>
                // 3. Generate new token with 'repo' scope
              </div>

              {connectSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg px-4 py-3 mb-6 text-[13px]">
                  {connectSuccess}
                </div>
              )}

              {connectError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 mb-6 text-[13px]">
                  {connectError}
                </div>
              )}

              {user?.githubUsername ? (
                <div className="bg-[#121216] border-[0.5px] border-white/10 rounded-[8px] p-5 max-w-md">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-white/70">Connected Account</span>
                    <span className="text-brand font-medium text-[13px]">@{user.githubUsername}</span>
                  </div>
                  <button
                    onClick={handleDisconnect}
                    disabled={connectLoading}
                    className="w-full flex items-center justify-center gap-2 rounded-[8px] h-11 border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors font-medium text-[13px]"
                  >
                    {connectLoading ? <Loader2 size={16} className="animate-spin" /> : 'Disconnect Account'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConnect} className="space-y-5 max-w-md">
                  <div>
                    <label htmlFor="github-username" className="form-label">Username</label>
                    <input
                      id="github-username"
                      type="text"
                      required
                      placeholder="octocat"
                      value={connectData.githubUsername}
                      onChange={(e) => setConnectData({ ...connectData, githubUsername: e.target.value })}
                      className="form-input rounded-[8px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="github-token" className="form-label">Token</label>
                    <input
                      id="github-token"
                      type="password"
                      required
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      value={connectData.githubToken}
                      onChange={(e) => setConnectData({ ...connectData, githubToken: e.target.value })}
                      className="form-input rounded-[8px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={connectLoading}
                    className="btn-primary w-full flex items-center justify-center gap-2 rounded-[8px] h-11"
                  >
                    {connectLoading ? <Loader2 size={16} className="animate-spin" /> : 'Save Token'}
                  </button>
                </form>
              )}
            </section>

            {/* Section 2: Analyze Repo */}
            <section>
              <div className="flex items-center gap-2 mb-6 text-white/90">
                <Search size={16} />
                <h2 className="text-sm font-semibold tracking-wide">Analyze Repository</h2>
                {loadingRepos && <Loader2 size={14} className="animate-spin text-white/50 ml-2" />}
              </div>

              {analyzeError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 mb-6 text-[13px] max-w-md">
                  {analyzeError}
                </div>
              )}

              <form onSubmit={handleAnalyze} className="max-w-2xl">
                {/* Toggle between Select and Manual */}
                <div className="flex bg-[#121216] border-[0.5px] border-white/10 rounded-[8px] p-1 w-max mb-6">
                  <button
                    type="button"
                    onClick={() => setInputMode('select')}
                    className={`px-4 py-2 text-[13px] font-medium rounded-[6px] transition-all ${
                      inputMode === 'select' ? 'bg-[#1e1e24] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
                    }`}
                  >
                    Select My Repo
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('manual')}
                    className={`px-4 py-2 text-[13px] font-medium rounded-[6px] transition-all ${
                      inputMode === 'manual' ? 'bg-[#1e1e24] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
                    }`}
                  >
                    Enter Manually
                  </button>
                </div>

                {inputMode === 'select' ? (
                  <div className="mb-5 max-w-md">
                    <label htmlFor="repo-select" className="form-label">Select Repository</label>
                    <div className="relative">
                      <select
                        id="repo-select"
                        className="form-input rounded-[8px] appearance-none cursor-pointer w-full pr-10"
                        value={`${analyzeData.owner}/${analyzeData.repo}`}
                        onChange={(e) => {
                          const [owner, repo] = e.target.value.split('/');
                          setAnalyzeData({ owner, repo });
                        }}
                      >
                        {userRepos.length === 0 && (
                          <option value="" disabled className="bg-[#0a0a0f] text-white/50">
                            {user?.githubUsername ? 'No repositories found.' : 'Connect GitHub token to list your repositories.'}
                          </option>
                        )}
                        {userRepos.map((r) => (
                          <option key={r.id} value={r.full_name} className="bg-[#0a0a0f] text-white">
                            {r.full_name} {r.private ? '(Private)' : ''}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-white/30">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4 mb-5 max-w-md">
                    <div className="flex-1">
                      <label htmlFor="repo-owner" className="form-label">Owner</label>
                      <input
                        id="repo-owner"
                        type="text"
                        required={inputMode === 'manual'}
                        placeholder="facebook"
                        value={analyzeData.owner}
                        onChange={(e) => setAnalyzeData({ ...analyzeData, owner: e.target.value })}
                        className="form-input rounded-[8px]"
                      />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="repo-name" className="form-label">Repository</label>
                      <input
                        id="repo-name"
                        type="text"
                        required={inputMode === 'manual'}
                        placeholder="react"
                        value={analyzeData.repo}
                        onChange={(e) => setAnalyzeData({ ...analyzeData, repo: e.target.value })}
                        className="form-input rounded-[8px]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={analyzeLoading}
                  className="btn-primary w-full max-w-md flex items-center justify-center gap-2 rounded-[8px] h-11"
                >
                  {analyzeLoading ? <Loader2 size={16} className="animate-spin" /> : 'Fetch & Analyze'}
                </button>
              </form>
            </section>
          </div>

        </main>
      </div>
    </div>
  );
};

export default GitHubConnect;
