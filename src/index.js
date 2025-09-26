// Файл: frontend/src/index.js (Полная версия с CustomThemeProvider)

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Импортируем наши кастомные провайдеры
import { NotificationProvider } from './context/NotificationContext';
import { CustomThemeProvider } from './context/ThemeContext'; // <-- Вот он

import App from './App';
// theme.js больше не импортируется здесь, так как тема создается внутри CustomThemeProvider

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      {/* 
        Оборачиваем приложение в наш CustomThemeProvider.
        Он, в свою очередь, уже содержит в себе стандартный ThemeProvider от MUI.
      */}
      <CustomThemeProvider>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <NotificationProvider>
            {/* CssBaseline должен быть ВНУТРИ провайдера темы, чтобы применить базовые стили */}
            <CssBaseline />
            <App />
          </NotificationProvider>
        </LocalizationProvider>
      </CustomThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);