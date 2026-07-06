// src/context/AuthContext.jsx
// Provides global authentication state across the entire app
// Any component can use useAuth() to access user data and auth functions

import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../api/axios';

// Create the context object
const AuthContext = createContext(null);

// AuthProvider - Wraps the app and provides auth state to all child components
export const AuthProvider = ({ children }) => {
  // State: stores the logged-in user object { id, name, email, githubUsername }
  const [user, setUser] = useState(null);

  // State: stores the JWT token string
  const [token, setToken] = useState(null);

  // State: true while we're checking if the user is already logged in on mount
  const [loading, setLoading] = useState(true);

  // On component mount, check if there's a saved token in localStorage
  // If yes, validate it by calling /api/auth/me and restore the session
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('devtrackr_token');

      if (savedToken) {
        try {
          // Set the token so the axios interceptor attaches it to the request
          setToken(savedToken);

          // Validate the token by fetching the current user's profile
          const response = await axiosInstance.get('/auth/me', {
            headers: { Authorization: `Bearer ${savedToken}` },
          });

          // If valid, restore the user session
          setUser(response.data.user);
        } catch (error) {
          // Token is invalid or expired — clear everything
          console.error('Session restore failed:', error.message);
          localStorage.removeItem('devtrackr_token');
          setToken(null);
          setUser(null);
        }
      }

      // Done checking — set loading to false so the app renders
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // login - Called after successful login/register
  // Saves user data and token to state and localStorage
  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('devtrackr_token', userToken);
  };

  // logout - Clears all auth state and removes token from storage
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('devtrackr_token');
  };

  // The value object provided to all consumers of this context
  const contextValue = {
    user,
    setUser,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token, // Boolean: true if user is logged in
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// useAuth - Custom hook to easily access auth context in any component
// Usage: const { user, login, logout, isAuthenticated } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
