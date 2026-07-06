// src/App.jsx
// Root component that defines all routes and navigation structure

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { Loader2 } from 'lucide-react';

// Import page components
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import GitHubConnect from './pages/GitHubConnect.jsx';
import Reports from './pages/Reports.jsx';
import Commits from './pages/Commits.jsx';
import PullRequests from './pages/PullRequests.jsx';

// ProtectedRoute - Redirects to /login if user is not authenticated
// Wraps any route that requires the user to be logged in
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // While we're checking the saved token on startup, show a loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-sans">
        <div className="text-center flex flex-col items-center">
          <Loader2 size={32} className="text-brand animate-spin mb-4" />
          <p className="text-white/40 text-[13px]">Loading DevTrackr...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If authenticated, render the actual page
  return children;
};

// App - Root component that sets up the React Router
const App = () => {
  const { isAuthenticated, loading } = useAuth();

  // Show loading screen during initial auth check
  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-sans">
        <div className="text-center flex flex-col items-center">
          <Loader2 size={32} className="text-brand animate-spin mb-4" />
          <p className="text-white/40 text-[13px]">Loading DevTrackr...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Root path: redirect to dashboard if logged in, otherwise to login */}
        <Route
          path="/"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
        />

        {/* Public routes: accessible without login */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected routes: require authentication */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/commits"
          element={
            <ProtectedRoute>
              <Commits />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pull-requests"
          element={
            <ProtectedRoute>
              <PullRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/connect"
          element={
            <ProtectedRoute>
              <GitHubConnect />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Catch-all: redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
