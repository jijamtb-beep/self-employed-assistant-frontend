import React, { useState, useEffect } from 'react';
import { Modal, Box, TextField, Button, Typography, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', sm: 450 },
  bgcolor: 'background.paper',
  border: 'none',
  borderRadius: 4,
  boxShadow: 24,
  p: { xs: 2, sm: 3, md: 4 },
};

function TransactionModal({ isOpen, onClose, onSave, transaction }) {
  const [formData, setFormData] = useState({ amount: '', description: '', transaction_type: 'INC' });

  useEffect(() => {
    if (transaction) {
      setFormData({
        amount: transaction.amount || '',
        description: transaction.description || '',
        transaction_type: transaction.transaction_type || 'INC',
      });
    }
  }, [transaction]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSave = () => {
    // Добавляем ID обратно в объект перед отправкой
    onSave({ ...transaction, ...formData });
  };

  if (!transaction) return null;

  return (
    <Modal open={isOpen} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h2" component="h2" sx={{ mb: 2 }}>
          Редактировать транзакцию
        </Typography>
        
        <TextField
          name="amount" label="Сумма (BYN)" type="number" fullWidth margin="normal"
          value={formData.amount} onChange={handleInputChange} required autoFocus
        />
        
        <TextField
          name="description" label="Описание" fullWidth margin="normal"
          value={formData.description} onChange={handleInputChange} required
        />
        
        <FormControl fullWidth margin="normal">
          <InputLabel>Тип</InputLabel>
          <Select
            name="transaction_type"
            label="Тип"
            value={formData.transaction_type}
            onChange={handleInputChange}
          >
              <MenuItem value="INC">Доход</MenuItem>
              <MenuItem value="EXP">Расход</MenuItem>
          </Select>
        </FormControl>
        
        <Box mt={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>Отмена</Button>
          <Button variant="contained" onClick={handleSave} sx={{ ml: 2 }}>Сохранить</Button>
        </Box>
      </Box>
    </Modal>
  );
}

export default TransactionModal;
