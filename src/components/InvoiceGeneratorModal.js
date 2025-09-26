// Файл: frontend/src/components/InvoiceGeneratorModal.js (Исправленная версия)

import React, { useState } from 'react';
import apiClient from '../api';
import { useNotifier } from '../context/NotificationContext';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, IconButton, TextField, 
  Table, TableBody, TableCell, TableHead, TableRow, Typography,
  TableContainer // <-- ВОТ НЕДОСТАЮЩИЙ ИМПОРТ
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import fileDownload from 'js-file-download';

function InvoiceGeneratorModal({ isOpen, onClose, client }) {
  const notifier = useNotifier();
  const [items, setItems] = useState([{ description: '', quantity: 1, price: '' }]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    if ((field === 'quantity' || field === 'price') && isNaN(value)) {
      return;
    }
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, price: '' }]);
  };

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const totalAmount = items.reduce((sum, item) => {
    return sum + (Number(item.quantity) * Number(item.price));
  }, 0);

  const handleGenerate = () => {
    setError('');
    const isValid = items.every(item => item.description && item.quantity > 0 && item.price > 0);
    if (!isValid) {
      setError('Пожалуйста, заполните все поля (описание, кол-во > 0, цена > 0) для каждой строки.');
      return;
    }

    setIsGenerating(true);
    apiClient.post(`/clients/${client.id}/generate-invoice/`, 
        { items }, 
        { responseType: 'blob' }
    )
    .then(response => {
        fileDownload(response.data, `invoice-${client.id}-${new Date().toISOString().split('T')[0]}.pdf`);
        notifier.success("Счет успешно сформирован!");
        onClose();
    })
    .catch(err => {
        console.error("Failed to generate invoice", err);
        notifier.error("Не удалось сформировать счет.");
    })
    .finally(() => setIsGenerating(false));
  };
  
  if (!client) return null;

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Новый счет для клиента "{client.name}"</DialogTitle>
      <DialogContent>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Описание услуги/работы</TableCell>
                <TableCell align="center" sx={{width: 120}}>Кол-во</TableCell>
                <TableCell align="right" sx={{width: 150}}>Цена за ед. (BYN)</TableCell>
                <TableCell align="right" sx={{width: 50}}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell><TextField fullWidth variant="standard" value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} /></TableCell>
                  <TableCell><TextField fullWidth variant="standard" type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} inputProps={{ min: 1, style: { textAlign: 'center' } }} /></TableCell>
                  <TableCell><TextField fullWidth variant="standard" type="number" value={item.price} onChange={e => handleItemChange(index, 'price', e.target.value)} inputProps={{ min: 0.01, step: 0.01, style: { textAlign: 'right' } }} /></TableCell>
                  <TableCell>
                    {items.length > 1 && <IconButton size="small" onClick={() => removeItem(index)}><DeleteIcon /></IconButton>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Button startIcon={<AddIcon />} onClick={addItem}>Добавить строку</Button>
            <Typography variant="h6">Итого: {totalAmount.toFixed(2)} BYN</Typography>
        </Box>
        {error && <Typography color="error" sx={{mt: 2}}>{error}</Typography>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleGenerate} variant="contained" disabled={isGenerating}>
          {isGenerating ? "Генерация..." : "Сформировать PDF"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default InvoiceGeneratorModal;