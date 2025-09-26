// Файл: frontend/src/components/StatusChip.js

import React from 'react';
import { Chip } from '@mui/material';

// Функция для сопоставления статуса с цветом и текстом
const getStatusProps = (status) => {
  switch (status) {
    case 'POT':
      return { label: 'Потенциальный', color: 'info' };
    case 'INP':
      return { label: 'В работе', color: 'primary' };
    case 'DON':
      return { label: 'Завершено', color: 'success' };
    case 'CAN':
      return { label: 'Отказ', color: 'error' };
    default:
      return { label: 'Неизвестно', color: 'default' };
  }
};

function StatusChip({ status }) {
  const { label, color } = getStatusProps(status);
  
  return (
    <Chip 
      label={label} 
      color={color}
      size="small"
      // Добавим немного стилей для консистентности
      sx={{ 
        fontWeight: 'bold', 
        borderRadius: '8px', 
      }}
    />
  );
}

export default StatusChip;