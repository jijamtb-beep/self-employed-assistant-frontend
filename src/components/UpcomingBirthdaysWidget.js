// Файл: frontend/src/components/UpcomingBirthdaysWidget.js (Исправленная версия)
import React, { useState, useEffect } from 'react';
import apiClient from '../api';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, List, ListItem, ListItemText, ListItemAvatar, Avatar,
  CircularProgress, IconButton
} from '@mui/material';
import CakeIcon from '@mui/icons-material/Cake';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function UpcomingBirthdaysWidget() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // --- ИСПРАВЛЕНИЕ ЗДЕСЬ ---
    // Убираем /clients из URL. Правильный путь: /api/birthdays/
    apiClient.get('/birthdays/')
      .then(response => {
        setClients(response.data);
      })
      .catch(error => {
        console.error("Failed to fetch upcoming birthdays", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleNavigate = (clientId) => {
    navigate(`/client/${clientId}`);
  };
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long'
    });
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" gutterBottom>Дни рождения в ближайшие 7 дней</Typography>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 100 }}>
          <CircularProgress />
        </Box>
      ) : clients.length > 0 ? (
        <List dense>
          {clients.map(client => (
            <ListItem
              key={client.id}
              secondaryAction={
                <IconButton edge="end" aria-label="go to client" onClick={() => handleNavigate(client.id)}>
                  <ArrowForwardIcon />
                </IconButton>
              }
              button
              onClick={() => handleNavigate(client.id)}
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <CakeIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText 
                primary={client.name} 
                secondary={formatDate(client.birthday)} 
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>
          В ближайшую неделю дней рождения нет.
        </Typography>
      )}
    </Paper>
  );
}

export default UpcomingBirthdaysWidget;