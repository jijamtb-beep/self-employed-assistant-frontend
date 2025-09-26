import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Button, Box, IconButton
} from '@mui/material';
import { DeleteOutline } from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import ru from 'date-fns/locale/ru';

export default function EventModal({ isOpen, onClose, onSave, onDelete, eventInfo }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  useEffect(() => {
    if (eventInfo) {
      setTitle(eventInfo.title || '');
      setDescription(eventInfo.extendedProps?.description || ''); 
      setStartTime(eventInfo.start ? new Date(eventInfo.start) : new Date());
      setEndTime(eventInfo.end ? new Date(eventInfo.end) : new Date(new Date(eventInfo.start).getTime() + 60 * 60 * 1000));
    }
  }, [eventInfo]);

  const handleSave = () => {
    if (!title) {
      alert('Пожалуйста, введите название события.');
      return;
    }
    onSave({
      id: eventInfo?.id,
      title,
      description,
      startTime,
      endTime,
    });
  };

  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить это событие?')) {
      onDelete(eventInfo.id);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
        <DialogTitle sx={{ typography: 'titleLarge', pb: 1 }}>
          {eventInfo?.id ? 'Редактировать событие' : 'Новое событие'}
        </DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '16px !important' }}>
          <TextField
            label="Название"
            fullWidth
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <DateTimePicker
              label="Время начала"
              value={startTime}
              onChange={setStartTime}
              renderInput={(params) => <TextField {...params} fullWidth />}
              // --- ИЗМЕНЕНИЕ ЗДЕСЬ ---
              slotProps={{
                textField: {
                  InputLabelProps: { shrink: true }
                }
              }}
            />
            <DateTimePicker
              label="Время окончания"
              value={endTime}
              onChange={setEndTime}
              renderInput={(params) => <TextField {...params} fullWidth />}
              // --- ИЗМЕНЕНИЕ ЗДЕСЬ ---
              slotProps={{
                textField: {
                  InputLabelProps: { shrink: true }
                }
              }}
            />
          </Box>
          <TextField
            label="Описание"
            fullWidth
            multiline
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
          <Box>
            {eventInfo?.id && (
              <IconButton onClick={handleDelete} color="error" aria-label="удалить">
                <DeleteOutline />
              </IconButton>
            )}
          </Box>
          <Box>
            <Button onClick={onClose} variant="text">Отмена</Button>
            <Button variant="contained" onClick={handleSave}>
              Сохранить
            </Button>
          </Box>
        </DialogActions>
      </LocalizationProvider>
    </Dialog>
  );
}