// Файл: frontend/src/pages/RegisterPage.js

import React, { useState } from 'react';
// --- 'useNavigate' УДАЛЕН ИЗ ЭТОЙ СТРОКИ ---
import { Link } from 'react-router-dom';
import apiClient from '../api';
// --- 'Box' УДАЛЕН ИЗ ЭТОЙ СТРОКИ ---
import { TextField, Button, Paper, Typography, Collapse, Alert } from '@mui/material';

function RegisterPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  // --- УДАЛЕНА СТРОКА const navigate = useNavigate(); ---

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (password !== password2) {
      setError('Пароли не совпадают.');
      return;
    }
    
    apiClient.post('/register/', { username, password, password2 })
      .then(response => {
        return apiClient.post('/token-auth/', { username, password });
      })
      .then(response => {
        const token = response.data.token;
        onLoginSuccess(token);
      })
      .catch(err => {
        console.error("Registration failed!", err);
        const errorData = err.response?.data;
        if (errorData) {
            const errorMessages = Object.entries(errorData).map(([key, value]) => `${key}: ${value}`).join('; ');
            setError(`Ошибка: ${errorMessages}`);
        } else {
            setError('Не удалось зарегистрироваться. Попробуйте снова.');
        }
      });
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} elevation={6}
        sx={{ p: 4, width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: 2 }}>
      
      <Typography variant="h2" component="h1" sx={{ textAlign: 'center', mb: 2 }}>
        Регистрация
      </Typography>
      
      <TextField label="Имя пользователя" variant="outlined" required fullWidth
        value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
      
      <TextField label="Пароль" type="password" variant="outlined" required fullWidth
        value={password} onChange={(e) => setPassword(e.target.value)} />

      <TextField label="Повторите пароль" type="password" variant="outlined" required fullWidth
        value={password2} onChange={(e) => setPassword2(e.target.value)} />

      <Collapse in={!!error}>
          <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
      </Collapse>
      
      <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 1 }}>
        Зарегистрироваться
      </Button>

      <Typography align="center" sx={{ mt: 2 }}>
        Уже есть аккаунт? <Link to="/login" style={{ color: '#ADC6FF' }}>Войти</Link>
      </Typography>
    </Paper>
  );
}

export default RegisterPage;