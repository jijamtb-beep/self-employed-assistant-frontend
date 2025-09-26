import React, { useState } from 'react';
import apiClient from '../api';
import { Box, TextField, Button, Grid, Typography, Collapse, Alert } from '@mui/material';

function AddClientForm({ onClientAdded }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!name) {
      setError('Имя клиента — обязательное поле.');
      return;
    }

    apiClient.post('/clients/', { name, email, phone, notes })
      .then(response => {
        onClientAdded(response.data);
      })
      .catch(err => {
        console.error("Failed to add client", err);
        const errorData = err.response?.data;
        if (errorData) {
            const errorMessages = Object.entries(errorData).map(([key, value]) => `${key}: ${value}`).join('; ');
            setError(`Ошибка: ${errorMessages}`);
        } else {
            setError('Не удалось добавить клиента. Попробуйте снова.');
        }
      });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
      <Typography variant="h3" gutterBottom>
        Добавить нового клиента
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Имя*"
            variant="outlined"
            fullWidth
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Email"
            type="email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Телефон"
            variant="outlined"
            fullWidth
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Заметки"
            variant="outlined"
            fullWidth
            multiline
            rows={4}
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </Grid>
      </Grid>
      
      <Button
        type="submit"
        variant="contained"
        sx={{ mt: 3, mb: 2 }}
      >
        Добавить клиента
      </Button>

      <Collapse in={!!error}>
          <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
      </Collapse>
    </Box>
  );
}

export default AddClientForm;