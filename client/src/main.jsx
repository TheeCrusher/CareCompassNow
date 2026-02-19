import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// ReactDOM.createRoot is the React 18 way of mounting the app.
// The order of providers matters:
//   BrowserRouter must wrap everything that uses navigation (useNavigate, Link, etc.)
//   AuthProvider must wrap everything that needs to know who is logged in
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
