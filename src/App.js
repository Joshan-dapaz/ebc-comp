import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';

// Import your pages
import LandingPage from './pages/LandingPage'; // <--- Import LandingPage
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import WalletPage from './pages/WalletPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('userToken'));
  const navigate = useNavigate();

  useEffect(() => {
    if (token) localStorage.setItem('userToken', token);
    else localStorage.removeItem('userToken');
  }, [token]);

  const logout = () => {
    // 1. Clear Storage
    localStorage.removeItem('userToken');
    localStorage.removeItem('appTheme');
    localStorage.removeItem('appLanguage');
    
    // 2. Clear Cookies
    document.cookie = "appTheme=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "appLanguage=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    setToken(null);
    
    // 3. Force Redirect to Landing Page
    window.location.href = '/'; 
  };

  return (
    // WRAP ROUTES IN PROVIDER
    <SettingsProvider>
      <Routes>
        {/* 1. DEFAULT ROUTE IS NOW LANDING PAGE */}
        <Route path="/" element={<LandingPage />} />
        
        {/* 2. AUTH ROUTES */}
        <Route path="/login" element={
           token ? <Navigate to="/dashboard" /> : <AuthPage setToken={setToken} />
        } />
        
        <Route path="/register" element={
           token ? <Navigate to="/dashboard" /> : <AuthPage setToken={setToken} />
        } />

        {/* 3. PROTECTED ROUTES */}
        <Route path="/dashboard" element={
           token ? <DashboardPage logout={logout} /> : <Navigate to="/login" />
        } />

        <Route path="/wallet" element={
           token ? <WalletPage logout={logout} /> : <Navigate to="/login" />
        } />

        <Route path="/settings" element={
           token ? <SettingsPage logout={logout} /> : <Navigate to="/login" />
        } />
      </Routes>
    </SettingsProvider>
  );
}

export default App;