// Файл: frontend/src/pages/ClientListPage.js (Исправленная версия импорта и логики)

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api';
import {
    Box, Typography, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper,
    CircularProgress, TextField, TableSortLabel, Button
} from '@mui/material';
// --- ИСПРАВЛЕННЫЙ ИМПОРТ ИКОНКИ ---
import GoogleIcon from '@mui/icons-material/Google'; 
import AddClientForm from '../components/AddClientForm';
import StatusChip from '../components/StatusChip';
import ImportContactsModal from '../components/ImportContactsModal';

function stableSort(array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] == null) return -1;
  if (a[orderBy] == null) return 1;
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
}

function ClientListPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('name');
  const [isImportModalOpen, setImportModalOpen] = useState(false);

  const visibleClients = useMemo(() => {
    if (!clients || clients.length === 0) return [];
    return stableSort(clients, getComparator(order, orderBy))
      .filter(client =>
          client && client.name && client.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [clients, order, orderBy, searchTerm]);

  const handleSortRequest = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  
  const fetchClients = () => {
    if (clients.length === 0) setLoading(true);
    apiClient.get('/clients/')
      .then(response => {
        // Проверяем, есть ли пагинация. Если да, берем `results`.
        if (response.data && Array.isArray(response.data.results)) {
            setClients(response.data.results);
        } else if (Array.isArray(response.data)) {
            setClients(response.data); // На случай, если пагинация отключена
        } else {
            console.error("Unexpected response structure for clients:", response.data);
            setClients([]);
        }
      })
      .catch(error => console.error("Error fetching clients", error))
      .finally(() => setLoading(false));
  };
  
  const handleClientAdded = () => { fetchClients(); };
  useEffect(() => { fetchClients(); }, []);
  const handleRowClick = (clientId) => { navigate(`/client/${clientId}`); };

  return (
    <Box>
      <Typography variant="h1" gutterBottom>Мои клиенты</Typography>
      <Paper elevation={3} sx={{ p: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h2">Список клиентов</Typography>
            <Button variant="outlined" size="small" startIcon={<GoogleIcon />} onClick={() => setImportModalOpen(true)}>Импорт</Button>
          </Box>
          <TextField label="Поиск по имени" variant="outlined" size="small" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </Box>
        {loading ? ( <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}><CircularProgress /></Box> ) : (
            <TableContainer>
              <Table><TableHead><TableRow><TableCell sortDirection={orderBy === 'name' ? order : false}><TableSortLabel active={orderBy === 'name'} direction={orderBy === 'name' ? order : 'asc'} onClick={() => handleSortRequest('name')}>Имя</TableSortLabel></TableCell><TableCell sortDirection={orderBy === 'status' ? order : false}><TableSortLabel active={orderBy === 'status'} direction={orderBy === 'status' ? order : 'asc'} onClick={() => handleSortRequest('status')}>Статус</TableSortLabel></TableCell><TableCell>Email</TableCell><TableCell align="right" sortDirection={orderBy === 'total_income' ? order : false}><TableSortLabel active={orderBy === 'total_income'} direction={orderBy === 'total_income' ? order : 'asc'} onClick={() => handleSortRequest('total_income')}>Доход</TableSortLabel></TableCell></TableRow></TableHead>
                <TableBody>{visibleClients.map(client => (<TableRow key={client.id} onClick={() => handleRowClick(client.id)} hover sx={{ cursor: 'pointer' }}><TableCell component="th" scope="row">{client.name}</TableCell><TableCell><StatusChip status={client.status} /></TableCell><TableCell>{client.email || 'N/A'}</TableCell><TableCell align="right" sx={{ color: 'lightgreen' }}>{parseFloat(client.total_income).toFixed(2)} BYN</TableCell></TableRow>))}</TableBody>
              </Table>
            </TableContainer>
        )}
        {visibleClients.length === 0 && !loading && <Typography sx={{ my: 3, textAlign: 'center' }}>{searchTerm ? 'Клиенты не найдены.' : 'У вас пока нет клиентов.'}</Typography>}
        <Box mt={4}><AddClientForm onClientAdded={handleClientAdded} /></Box>
      </Paper>
      <ImportContactsModal isOpen={isImportModalOpen} onClose={() => setImportModalOpen(false)} onSuccess={fetchClients} />
    </Box>
  );
}

export default ClientListPage;