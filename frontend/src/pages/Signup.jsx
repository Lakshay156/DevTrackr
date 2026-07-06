// src/pages/Signup.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Terminal, Loader2 } from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post('/auth/register', formData);
      const { token, user } = response.data;
      login(user, token);
      navigate('/connect');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-center items-center px-4 font-sans text-white relative overflow-hidden">
      <div className="w-full max-w-md animate-fade-in z-10">

        <div className="bg-brand-card border-[0.5px] border-white/[0.08] rounded-[16px] p10 p-[40px] shadow-2xl">
          
          <div className="flex flex-col items-center justify-center mb-10">
            <div className="flex items-center gap-2 text-white mb-2">
              <Terminal size={24} />
              <span className="font-display font-bold text-2xl tracking-tight">DevTrackr</span>
            </div>
            <p className="text-[13px] text-white/55">Start tracking your productivity today</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 mb-6 text-[13px]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="signup-name" className="form-label">Full Name</label>
              <input
                id="signup-name"
                name="name"
                type="text"
                required
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                className="form-input rounded-[8px]"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="form-label">Email</label>
              <input
                id="signup-email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="form-input rounded-[8px]"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="form-label">Password</label>
              <input
                id="signup-password"
                name="password"
                type="password"
                required
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                className="form-input rounded-[8px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2 rounded-[8px] font-sans h-11"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-white/30 text-[13px] mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-brand hover:text-brand-light font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
