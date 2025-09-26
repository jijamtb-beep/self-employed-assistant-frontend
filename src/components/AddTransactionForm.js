// Файл: frontend/src/components/AddTransactionForm.js (Исправленная версия)

import React, { useState } from 'react';
import apiClient from '../api';
import { Box, TextField, Button, Typography, Grid, FormControl, InputLabel, Select, MenuItem, Collapse, Alert } from '@mui/material';

function AddTransactionForm({ clientId, onTransactionAdded }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [transactionType, setTransactionType] = useState('INC');
  const [error, setError] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Сумма должна быть положительным числом.');
      return;
    }
    
    apiClient.post('/transactions/', {
      amount: parsedAmount,
      description,
      transaction_type: transactionType,
      client: clientId || null,
    })
    .then(response => {
      // --- ИСПРАВЛЕНИЕ ЗДЕСЬ ---
      // Просто вызываем колбэк без аргументов
      onTransactionAdded();
      
      // Сбрасываем поля формы
      setAmount('');
      setDescription('');
    })
    .catch(err => {
      console.error("Failed to add transaction", err);
      setError('Не удалось добавить транзакцию.');
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h3" gutterBottom>Добавить транзакцию</Typography>
      <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}><TextField fullWidth label="Сумма (BYN)" type="number" value={amount} onChange={e => setAmount(e.target.value)} required /></Grid>
          <Grid item xs={12} sm={4}><TextField fullWidth label="Описание" value={description} onChange={e => setDescription(e.target.value)} required /></Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
                <InputLabel>Тип</InputLabel>
                <Select value={transactionType} label="Тип" onChange={e => setTransactionType(e.target.value)}>
                    <MenuItem value="INC">Доход</MenuItem>
                    <MenuItem value="EXP">Расход</MenuItem>
                </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}><Button type="submit" variant="contained">Добавить</Button></Grid>
      </Grid>
      <Collapse in={!!error}><Alert severity="error" sx={{mt: 2}} onClose={() => setError('')}>{error}</Alert></Collapse>
    </Box>
  );
}

export default AddTransactionForm;