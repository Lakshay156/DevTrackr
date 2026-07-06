// src/api/axios.js
// Creates a configured axios instance for all API calls to the backend

import axios from 'axios';

// Base URL logic:
// - In production (Vercel): uses VITE_API_URL env variable (set in Vercel dashboard)
// - In local development: falls back to http://localhost:5000/api
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create an axios instance with the backend base URL
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: automatically attach the JWT token to every request
// This runs before every API call is sent
axiosInstance.interceptors.request.use(
  (config) => {
    // Get the token from localStorage where we store it after login
    const token = localStorage.getItem('devtrackr_token');

    // If a token exists, add it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => {
    // If there's an error building the request, reject the promise
    return Promise.reject(error);
  }
);

export default axiosInstance;
