import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider><App /></AuthProvider>
      <Toaster position="top-right" toastOptions={{ style: { borderRadius: 20, background: '#fffafb', color: '#3d0a22', border: '1px solid #f0a9c2' } }} />
    </BrowserRouter>
  </React.StrictMode>
);
