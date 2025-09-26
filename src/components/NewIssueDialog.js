import React, { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem } from '@mui/material';
import api from '../api';

export default function NewIssueDialog({ open, onClose, onCreated }){
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');

  useEffect(()=>{ if(open){ api.get('/tracker/projects/').then(r=>setProjects(r.data)).catch(()=>{}); } },[open]);

  const handleCreate = async ()=>{
    const payload = { title, description, project: projectId };
    const res = await api.post('/tracker/issues/', payload);
    if(res && res.data){ onCreated && onCreated(res.data); }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Создать задачу</DialogTitle>
      <DialogContent>
        <TextField label="Заголовок" fullWidth sx={{mb:2}} value={title} onChange={(e)=>setTitle(e.target.value)} />
        <TextField label="Описание" fullWidth multiline rows={4} sx={{mb:2}} value={description} onChange={(e)=>setDescription(e.target.value)} />
        <TextField label="Проект" select fullWidth value={projectId} onChange={(e)=>setProjectId(e.target.value)}>
          {projects.map(p=> (<MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>))}
        </TextField>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button variant="contained" onClick={handleCreate}>Создать</Button>
      </DialogActions>
    </Dialog>
  );
}
