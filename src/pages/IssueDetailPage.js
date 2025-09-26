import React, {useEffect, useState} from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, TextField, Button } from '@mui/material';
import { useParams } from 'react-router-dom';
import api from '../api';

export default function IssueDetailPage(){
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [comment, setComment] = useState('');

  useEffect(()=>{
    api.get(`/tracker/issues/${id}/`).then(r=>setIssue(r.data)).catch(()=>{});
  },[id]);

  const handleAddComment = async ()=>{
    if(!comment) return;
    const res = await api.post('/tracker/comments/', { issue: id, body: comment });
    setComment('');
    // refresh
    const r = await api.get(`/tracker/issues/${id}/`);
    setIssue(r.data);
  }

  if(!issue) return <Typography>Загрузка...</Typography>;

  return (
    <Box>
      <Typography variant="h4" sx={{mb:2}}>{issue.title}</Typography>
      <Paper sx={{p:2, mb:2}}>
        <Typography variant="subtitle1">Описание</Typography>
        <Typography sx={{mt:1}}>{issue.description || 'Нет описания'}</Typography>
      </Paper>

      <Paper sx={{p:2}}>
        <Typography variant="subtitle1">Комментарии</Typography>
        <List>
          {(issue.comments || []).map(c => (
            <ListItem key={c.id}><ListItemText primary={c.body} secondary={c.author_username} /></ListItem>
          ))}
        </List>
        <Box sx={{display:'flex', gap:1, mt:2}}>
          <TextField fullWidth placeholder="Написать комментарий" value={comment} onChange={(e)=>setComment(e.target.value)} />
          <Button variant="contained" onClick={handleAddComment}>Отправить</Button>
        </Box>
      </Paper>
    </Box>
  );
}
