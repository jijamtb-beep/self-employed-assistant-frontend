import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import api from '../api';

export default function NewProjectDialog({ open, onClose, onCreated }){
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    try{
      const res = await api.post('/tracker/projects/', { name, description });
      if(res && res.data){ onCreated && onCreated(res.data); }
    }catch(err){
      const msg = err.response?.data?.detail || err.message;
      alert('Ошибка создания проекта: ' + msg);
    }finally{ setLoading(false); }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Создать проект</DialogTitle>
      <DialogContent>
        <TextField label="Название" fullWidth sx={{mb:2}} value={name} onChange={(e)=>setName(e.target.value)} />
        <TextField label="Описание" fullWidth multiline rows={4} sx={{mb:2}} value={description} onChange={(e)=>setDescription(e.target.value)} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button variant="contained" onClick={handleCreate} disabled={loading}>Создать</Button>
      </DialogActions>
    </Dialog>
  );
}
