import React, {useEffect, useState} from 'react';
import { Box, Typography, Grid, Paper, Button, List, ListItem, ListItemText, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import api from '../api';
import NewIssueDialog from '../components/NewIssueDialog';
import NewProjectDialog from '../components/NewProjectDialog';
import { useNavigate } from 'react-router-dom';

export default function TrackerPage(){
  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [openNew, setOpenNew] = useState(false);
  const [openNewProject, setOpenNewProject] = useState(false);
  const navigate = useNavigate();

  useEffect(()=>{
    api.get('/tracker/projects/').then(r=>setProjects(r.data)).catch(()=>{});
    api.get('/tracker/issues/').then(r=>setIssues(r.data)).catch(()=>{});
  },[]);

  const handleIssueClick = (id)=> navigate(`/tracker/issue/${id}`);

  return (
    <Box>
      <Box sx={{display:'flex', justifyContent:'space-between', alignItems:'center', mb:3}}>
          <Typography variant="h4">Трекер задач</Typography>
          <Box>
            <Button variant="outlined" sx={{mr:1}} onClick={()=>setOpenNewProject(true)}>Создать проект</Button>
            <Button variant="contained" startIcon={<AddIcon/>} onClick={()=>setOpenNew(true)}>Создать задачу</Button>
          </Box>
        </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper sx={{p:2}}>
            <Typography variant="h6" sx={{mb:1}}>Проекты</Typography>
            <List dense>
              {projects.map(p=> (
                <ListItem key={p.id} divider>
                  <ListItemText primary={p.name} secondary={p.owner_username} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper sx={{p:2}}>
            <Typography variant="h6" sx={{mb:1}}>Последние задачи</Typography>
            <List>
              {issues.map(i=> (
                <ListItem key={i.id} button onClick={()=>handleIssueClick(i.id)}>
                  <ListItemText primary={i.title} secondary={`Проект: ${i.project} • ${i.reporter_username || '—'}`} />
                  <Chip label={i.status} size="small" color={i.status === 'DONE' ? 'success' : (i.status === 'INPR' ? 'warning' : 'default')} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

    <NewIssueDialog open={openNew} onClose={()=>setOpenNew(false)} onCreated={(issue)=>{ setOpenNew(false); navigate(`/tracker/issue/${issue.id}`); }} />
    <NewProjectDialog open={openNewProject} onClose={()=>setOpenNewProject(false)} onCreated={(project)=>{ setOpenNewProject(false); // refresh projects list
      api.get('/tracker/projects/').then(r=>setProjects(r.data)).catch(()=>{});
    }} />
    </Box>
  );
}
