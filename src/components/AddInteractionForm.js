// Файл: frontend/src/components/AddInteractionForm.js

import React, { useState } from 'react';
import apiClient from '../api';
import { Box, TextField, Button, Typography, FormControl, InputLabel, Select, MenuItem, Collapse, Alert } from '@mui/material';

function AddInteractionForm({ clientId, onInteractionAdded }) {
  const [interactionType, setInteractionType] = useState('CALL');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!description) {
      setError('Описание не может быть пустым.');
      return;
    }

    apiClient.post('/interactions/', {
      interaction_type: interactionType,
      description,
      client: clientId,
    })
    .then(response => {
      onInteractionAdded(response.data);
      setDescription('');
    })
    .catch(err => {
      console.error("Failed to add interaction", err);
      setError('Не удалось добавить запись о взаимодействии.');
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h3" gutterBottom>Добавить взаимодействие</Typography>
      <FormControl fullWidth margin="normal">
          <InputLabel>Тип</InputLabel>
          <Select
              value={interactionType}
              label="Тип"
              onChange={e => setInteractionType(e.target.value)}
          >
              <MenuItem value="CALL">Звонок</MenuItem>
              <MenuItem value="MEET">Встреча</MenuItem>
              <MenuItem value="MAIL">Email</MenuItem>
              <MenuItem value="OTHR">Другое</MenuItem>
          </Select>
      </FormControl>
      <TextField
        label="Описание"
        fullWidth
        multiline
        rows={3}
        value={description}
        onChange={e => setDescription(e.target.value)}
        required
        margin="normal"
      />
      <Button type="submit" variant="contained" sx={{ mt: 1 }}>
        Добавить запись
      </Button>
      <Collapse in={!!error}>
          <Alert severity="error" sx={{mt: 2}} onClose={() => setError('')}>{error}</Alert>
      </Collapse>
    </Box>
  );
}

export default AddInteractionForm;