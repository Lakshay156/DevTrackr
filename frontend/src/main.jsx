// src/main.jsx
// Entry point of the React application - renders the root component into the DOM

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// Import global CSS (includes Tailwind directives)
import './index.css';

// Mount the React app to the #root div in index.html
// Wrap the entire app with AuthProvider so all components can access auth state
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
