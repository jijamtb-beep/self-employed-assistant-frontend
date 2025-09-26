// Файл: frontend/src/pages/DashboardPage.js

import React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import UpcomingBirthdaysWidget from '../components/UpcomingBirthdaysWidget';
// В будущем мы добавим сюда и другие виджеты

function DashboardPage() {
  return (
    <Box>
      <Typography variant="h1" gutterBottom>
        Главная
      </Typography>
      <Grid container spacing={3}>
        {/* Виджет дней рождения */}
        <Grid item xs={12} md={6} lg={4}>
          <UpcomingBirthdaysWidget />
        </Grid>

        {/* Сюда можно будет добавить виджет с событиями календаря */}
        {/* <Grid item xs={12} md={6} lg={4}>
          <Paper sx={{ p: 2, height: '100%' }}>
             <Typography variant="h6">События на сегодня</Typography>
          </Paper>
        </Grid> */}
        
        {/* Сюда можно будет добавить виджет с финансами */}
        {/* <Grid item xs={12} md={6} lg={4}>
          <Paper sx={{ p: 2, height: '100%' }}>
             <Typography variant="h6">Финансы за месяц</Typography>
          </Paper>
        </Grid> */}
      </Grid>
    </Box>
  );
}

export default DashboardPage;