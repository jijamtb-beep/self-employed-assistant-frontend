// Файл: frontend/src/components/LoginForm.js (Версия с Firebase)

import React, { useState } from 'react';
import apiClient from '../api';
import { Link } from 'react-router-dom';

// Импортируем auth из нашего файла firebase.js и необходимые функции Firebase
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

// Компоненты Material UI
import { TextField, Button, Paper, Typography, Collapse, Alert, Box, Divider } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';

function LoginForm({ onLoginSuccess }) {
  // Состояния для формы
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Обработчик для обычной формы входа (логин + пароль)
  const handleLocalSubmit = (event) => {
    event.preventDefault();
    setError('');

    apiClient.post('/auth/token/', { username, password })
      .then(response => {
        onLoginSuccess(response.data.token);
      })
      .catch(err => {
        console.error("Login failed!", err);
        setError('Не удалось войти. Проверьте имя пользователя и пароль.');
      });
  };
  
  // Обработчик для входа через Google с помощью Firebase
  const handleGoogleSignIn = async () => {
    // Создаем экземпляр провайдера Google
    const provider = new GoogleAuthProvider();
    try {
      // Инициируем всплывающее окно для входа
      const result = await signInWithPopup(auth, provider);
      
      // Если вход успешен, Firebase возвращает объект с информацией о пользователе
      const user = result.user;
      
      // Получаем Firebase ID Token этого пользователя.
      // Это безопасный JWT, который мы отправим на наш бэкенд для проверки.
      const idToken = await user.getIdToken(true); // `true` для принудительного обновления
      
  // Отправляем токен на наш бэкенд
  // Передаём также email — это нужно для fallback-логики на бэке
  // (если Firebase id_token не проходит проверку, но у нас есть
  // глобальный токен в Authorization header, бэкенд создаст/вернёт DRF токен по email).
  apiClient.post('/auth/google/', { id_token: idToken, email: user.email })
        .then(response => {
          // Наш бэкенд проверил токен, нашел/создал пользователя и вернул наш внутренний токен
          onLoginSuccess(response.data.token);
          // Сохраняем минимальную инфу о пользователе, если она возвращена
          if (response.data.user) {
            try {
              localStorage.setItem('user', JSON.stringify(response.data.user));
            } catch (e) {
              console.warn('Failed to save user to localStorage', e);
            }
          }
        })
        .catch(err => {
          console.error("Backend login failed!", err.response?.data);
          setError('Не удалось авторизоваться на сервере. Попробуйте снова.');
        });

    } catch (err) {
      console.error("Firebase sign-in error", err);
      // Обрабатываем типичные ошибки, например, закрытие окна пользователем
      if (err.code !== 'auth/popup-closed-by-user') {
          setError('Ошибка входа через Google. Попробуйте снова.');
      }
    }
  };

  return (
    <Paper 
        elevation={6} 
        sx={{ 
            p: 4, 
            width: '100%', 
            maxWidth: '400px', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 2 
        }}
    >
      <Typography variant="h2" component="h1" sx={{ textAlign: 'center', mb: 2 }}>
        Вход в систему
      </Typography>

      {/* Наша красивая кастомная кнопка */}
      <Button
        variant="outlined"
        startIcon={<GoogleIcon />}
        onClick={handleGoogleSignIn} // При клике вызываем функцию входа через Firebase
        fullWidth
        size="large"
        sx={{ 
          color: 'text.primary',
          borderColor: 'outline',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover'
          }
        }}
      >
        Войти через Google
      </Button>

      <Divider>или</Divider>

      <Box component="form" onSubmit={handleLocalSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <TextField 
      label="Имя пользователя (Email)" 
      variant="outlined" 
      required 
      fullWidth 
      value={username} 
      onChange={(e) => setUsername(e.target.value)} 
      autoFocus 
    />
        <TextField 
            label="Пароль" 
            type="password" 
            variant="outlined" 
            required 
            fullWidth 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
        />
        <Collapse in={!!error}>
            <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
        </Collapse>
        <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 1 }}>
            Войти
        </Button>
        <Typography align="center" sx={{ mt: 2 }}>
          Нет аккаунта? <Link to="/register" style={{ color: '#ADC6FF' }}>Зарегистрироваться</Link>
        </Typography>
      </Box>
    </Paper>
  );
}

export default LoginForm;