import React, { useState, useEffect, useCallback } from 'react';
import apiClient from '../api';
import { Box, Button, Typography, Paper, CircularProgress } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';

// Функция для форматирования секунд в формат ЧЧ:ММ:СС
const formatDuration = (totalSeconds) => {
  if (totalSeconds < 0) totalSeconds = 0;
  
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  return [hours, minutes, seconds]
    .map(v => v < 10 ? "0" + v : v)
    .join(":");
};


function TimeTracker({ clientId, onTimerStop }) {
  const [activeTimer, setActiveTimer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Функция для проверки активного таймера на сервере
  const checkActiveTimer = useCallback(() => {
    setLoading(true);
    apiClient.get('/time-entries/active-timer/')
      .then(response => {
        setActiveTimer(response.data);
      })
      .catch(error => console.error("Error checking active timer", error))
      .finally(() => setLoading(false));
  }, []);

  // Проверяем таймер при первой загрузке компонента
  useEffect(() => {
    checkActiveTimer();
  }, [checkActiveTimer]);
  
  // Логика для тикающего таймера
  useEffect(() => {
    let interval;
    if (activeTimer && activeTimer.id) {
      const startTime = new Date(activeTimer.start_time).getTime();
      
      interval = setInterval(() => {
        const now = new Date().getTime();
        setElapsedTime(Math.floor((now - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);


  const handleToggleTimer = () => {
    setLoading(true);
    
    // --- ИЗМЕНЕНИЕ ЗДЕСЬ ---
    // Преобразуем clientId в число перед отправкой
    const payload = { client_id: parseInt(clientId, 10) };
    
    apiClient.post('/time-entries/toggle-timer/', payload)
      .then(response => {
        if (response.data.status === 'stopped') {
          onTimerStop(response.data.entry);
          setActiveTimer(null);
        } else {
          setActiveTimer(response.data.entry);
        }
      })
      .catch(error => console.error("Error toggling timer", error))
      .finally(() => setLoading(false));
  };
  
  if (loading) {
    return (
      <Paper elevation={3} sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={24} />
        <Typography sx={{ ml: 2 }}>Проверка таймера...</Typography>
      </Paper>
    );
  }
  
  const isTimerForThisClient = activeTimer && activeTimer.client === parseInt(clientId, 10);

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Typography variant="h2" gutterBottom>Учет времени</Typography>
      
      {/* Если таймер активен И он для этого клиента */}
      {activeTimer && isTimerForThisClient ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            variant="contained"
            color="error"
            startIcon={<StopIcon />}
            onClick={handleToggleTimer}
          >
            Остановить
          </Button>
          <Typography variant="h5" component="span" sx={{ fontFamily: 'monospace' }}>
            {formatDuration(elapsedTime)}
          </Typography>
        </Box>
      ) : (
        <Button
          variant="contained"
          startIcon={<PlayArrowIcon />}
          onClick={handleToggleTimer}
          // Блокируем кнопку "Старт", если таймер уже запущен для ДРУГОГО клиента
          disabled={!!activeTimer} 
        >
          Начать работу
        </Button>
      )}

      {/* Показываем сообщение, если таймер запущен для другого клиента */}
      {activeTimer && !isTimerForThisClient && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Таймер уже запущен для другого клиента.
        </Typography>
      )}
    </Paper>
  );
}

export default TimeTracker;