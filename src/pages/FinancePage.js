// Файл: frontend/src/pages/FinancePage.js (Финальная версия с JSX)

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api';
import { useNotifier } from '../context/NotificationContext';
import { 
    Box, Paper, Typography, Grid, Table, TableBody, TableCell, 
    TableHead, TableRow, TableContainer, CircularProgress, IconButton 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import AddTransactionForm from '../components/AddTransactionForm';
import ProfitChart from '../components/ProfitChart';
import TransactionModal from '../components/TransactionModal';

function FinancePage() {
  const [transactions, setTransactions] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const notifier = useNotifier();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const fetchData = useCallback(() => {
    setLoading(true);

    Promise.all([
      apiClient.get('/transactions/'),
      apiClient.get('/finance/summary/')
    ])
    .then(([transactionsResponse, summaryResponse]) => {
      const transactionsData = transactionsResponse.data.results || transactionsResponse.data || [];
      setTransactions(transactionsData);
      setSummaryData(summaryResponse.data);
    })
    .catch(err => {
      console.error("Error fetching financial data", err);
      notifier.error('Не удалось загрузить финансовые данные');
    })
    .finally(() => setLoading(false));
  }, [notifier]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const processChartData = (data, dateField, labelFormat) => {
    if (!data) return { labels: [], netProfitData: [] };
    const labels = data.map(item => new Date(item[dateField]).toLocaleDateString('ru-RU', labelFormat));
    const netProfitData = data.map(item => parseFloat(item.income || 0) - parseFloat(item.expense || 0));
    return { labels, netProfitData };
  };

  const allTimeChartData = processChartData(summaryData?.all_time, 'month', { month: 'short', year: 'numeric' });
  const thisMonthChartData = processChartData(summaryData?.this_month, 'day', { day: 'numeric', month: 'short' });
  
  const totals = transactions.reduce((acc, t) => {
    const amount = parseFloat(t.amount) || 0;
    if (t.transaction_type === 'INC') acc.income += amount;
    else acc.expense += amount;
    return acc;
  }, { income: 0, expense: 0 });
  
  const netProfit = totals.income - totals.expense;

  const handleEditClick = (transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleUpdate = (updatedTransactionData) => {
    // В TransactionModal мы теперь отправляем весь объект, включая ID
    apiClient.put(`/transactions/${updatedTransactionData.id}/`, updatedTransactionData)
        .then(() => {
            notifier.success('Транзакция успешно обновлена.');
            setIsModalOpen(false);
            setSelectedTransaction(null);
            fetchData();
        })
        .catch(error => {
            console.error("Failed to update transaction", error);
            notifier.error('Не удалось обновить транзакцию.');
        });
  };


  const handleDelete = (transactionId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту транзакцию?')) {
        apiClient.delete(`/transactions/${transactionId}/`)
            .then(() => {
                notifier.success('Транзакция успешно удалена.');
                fetchData();
            })
            .catch(error => {
                console.error("Failed to delete transaction", error);
                notifier.error('Не удалось удалить транзакцию.');
            });
    }
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }
    
  // --- ВОССТАНОВЛЕННЫЙ JSX ---
  return (
    <Box>
      <Typography variant="h1" gutterBottom>Финансы</Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Общий доход</Typography>
            <Typography variant="h4" color="success.main">{totals.income.toFixed(2)} BYN</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Общий расход</Typography>
            <Typography variant="h4" color="error.main">{totals.expense.toFixed(2)} BYN</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Чистая прибыль</Typography>
            <Typography variant="h4" color={netProfit >= 0 ? 'primary.main' : 'error.main'}>{netProfit.toFixed(2)} BYN</Typography>
          </Paper>
        </Grid>
      </Grid>
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={6}><Paper sx={{ p: 2 }}><ProfitChart chartData={thisMonthChartData} title="Динамика за этот месяц" /></Paper></Grid>
        <Grid item xs={12} lg={6}><Paper sx={{ p: 2 }}><ProfitChart chartData={allTimeChartData} title="Динамика по месяцам" /></Paper></Grid>
      </Grid>
      
      <Paper elevation={3} sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="h2" gutterBottom>История операций</Typography>
        <AddTransactionForm onTransactionAdded={fetchData} />
        
        <TableContainer sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Дата</TableCell>
                <TableCell>Описание</TableCell>
                <TableCell>Клиент</TableCell>
                <TableCell align="right">Сумма</TableCell>
                <TableCell align="center">Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{new Date(t.transaction_date).toLocaleDateString('ru-RU')}</TableCell>
                  <TableCell>{t.description}</TableCell>
                  <TableCell>{t.client_name ? <Link to={`/client/${t.client}`}>{t.client_name}</Link> : '–'}</TableCell>
                  <TableCell align="right" sx={{ color: t.transaction_type === 'INC' ? 'success.light' : 'error.light', fontWeight: 'bold' }}>
                    {t.transaction_type === 'INC' ? '+' : '−'} {parseFloat(t.amount).toFixed(2)} BYN
                  </TableCell>
                  <TableCell align="center">
                    <IconButton onClick={() => handleEditClick(t)}><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDelete(t.id)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {transactions.length === 0 && <Typography sx={{ my: 3, textAlign: 'center' }}>Транзакций пока нет.</Typography>}
      </Paper>

      {isModalOpen && <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleUpdate} transaction={selectedTransaction} />}
    </Box>
  )
}

export default FinancePage;