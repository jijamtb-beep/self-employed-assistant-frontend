// Файл: frontend/src/App.js (Исправленная версия)

import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';

import LoginForm from './components/LoginForm';
import RegisterPage from './pages/RegisterPage';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  // --- ИСПРАВЛЕНА ОШИБКА СИНТАКСИСА ЗДЕСЬ ---
  // При старте приложения: если в сборке присутствует REACT_APP_GLOBAL_API_TOKEN,
  // положим его в localStorage, чтобы фронтенд автоматически посылал токен.
  if (process.env.REACT_APP_GLOBAL_API_TOKEN && !localStorage.getItem('token')) {
    try { localStorage.setItem('token', process.env.REACT_APP_GLOBAL_API_TOKEN); } catch (e) { console.warn('Failed to set global token in localStorage', e); }
  }

  const [token, setToken] = useState(() => localStorage.getItem('token'));
  
  const navigate = useNavigate();
  
  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    navigate('/dashboard'); 
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };
  
  useEffect(() => {
    const handleStorageChange = () => { 
      setToken(localStorage.getItem('token')); 
    };
    window.addEventListener('storage', handleStorageChange);
    return () => { 
      window.removeEventListener('storage', handleStorageChange); 
    };
  }, []);
  
  return (
    <Routes>
      <Route path="/login" element={<LoginForm onLoginSuccess={handleLoginSuccess} />} />
      <Route path="/register" element={<RegisterPage onLoginSuccess={handleLoginSuccess} />} />
      <Route
        path="*"
        element={
          <ProtectedRoute token={token}>
            <MainLayout onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;