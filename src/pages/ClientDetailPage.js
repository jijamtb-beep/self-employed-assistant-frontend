// Файл: frontend/src/pages/ClientDetailPage.js (ПОЛНАЯ РАБОЧАЯ ВЕРСИЯ СО ВСЕМИ БЛОКАМИ)

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import apiClient from '../api';
import { useNotifier } from '../context/NotificationContext';
import {
    Box, Paper, Typography, Button, Grid, TextField,
    CircularProgress, Alert, Collapse, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, IconButton,
    FormControl, Select, MenuItem, List, ListItem, ListItemText, Divider
} from '@mui/material';
import { MobileDatePicker } from '@mui/x-date-pickers/MobileDatePicker';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import AddTransactionForm from '../components/AddTransactionForm';
import AddInteractionForm from '../components/AddInteractionForm';
import TransactionModal from '../components/TransactionModal';
import StatusChip from '../components/StatusChip';
import TimeTracker from '../components/TimeTracker';

const formatDuration = (totalSeconds) => {
    if (!totalSeconds || totalSeconds < 0) return '00:00:00';
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return [hours, minutes, seconds].map(v => v < 10 ? "0" + v : v).join(":");
};

function ClientDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const notifier = useNotifier();

    const [client, setClient] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [interactions, setInteractions] = useState([]);
    const [timeEntries, setTimeEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', notes: '', birthday: null });
    const [editError, setEditError] = useState('');
    
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    const fetchData = useCallback((controller) => {
        const options = { signal: controller?.signal };
        Promise.all([
            apiClient.get(`/clients/${id}/`, options),
            apiClient.get(`/transactions/?client_id=${id}`, options),
            apiClient.get(`/interactions/?client_id=${id}`, options),
            apiClient.get(`/time-entries/?client_id=${id}`, options),
        ])
        .then(([clientRes, transactionsRes, interactionsRes, timeEntriesRes]) => {
            setClient(clientRes.data);
            setFormData({ ...clientRes.data, birthday: clientRes.data.birthday ? new Date(clientRes.data.birthday) : null });
            setTransactions(transactionsRes.data.results || transactionsRes.data || []);
            setInteractions(interactionsRes.data.results || interactionsRes.data || []);
            setTimeEntries(timeEntriesRes.data.results || timeEntriesRes.data || []);
        })
        .catch(err => {
            if (err.name !== 'CanceledError') { notifier.error('Не удалось загрузить данные клиента.'); }
        })
        .finally(() => setLoading(false));
    }, [id, notifier]);

    useEffect(() => {
        setLoading(true);
        const controller = new AbortController();
        fetchData(controller);
        return () => controller.abort();
    }, [id, fetchData]);

    const handleDelete = () => {
        if (window.confirm('Вы уверены? Удаление клиента необратимо.')) {
            apiClient.delete(`/clients/${id}/`).then(() => {
                notifier.success('Клиент удален.');
                navigate('/clients');
            }).catch(() => notifier.error('Ошибка удаления.'));
        }
    };

    const handleSave = () => {
        const payload = {
            ...formData,
            birthday: formData.birthday ? formData.birthday.toISOString().split('T')[0] : null
        };
        delete payload.total_income; delete payload.total_expense;

        apiClient.patch(`/clients/${id}/`, payload).then(response => {
            setClient(response.data);
            setIsEditing(false);
            notifier.success('Данные клиента обновлены.');
        }).catch(err => {
            const errorData = err.response?.data;
            const errorMessages = errorData ? Object.values(errorData).flat().join(' ') : 'Попробуйте снова.';
            setEditError(`Ошибка обновления: ${errorMessages}`);
        });
    };
    
    const handleStatusChange = (event) => {
        const newStatus = event.target.value;
        apiClient.patch(`/clients/${id}/`, { status: newStatus })
          .then(response => { setClient(response.data); notifier.success('Статус клиента обновлен!'); })
          .catch(() => { fetchData(); notifier.error('Не удалось обновить статус.'); });
    };

    const handleTimerStop = () => fetchData();
    const handleTransactionAdded = () => fetchData();
    const handleInteractionAdded = () => fetchData();
    const handleInputChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleDateChange = (newDate) => setFormData(prev => ({ ...prev, birthday: newDate }));
    
    const handleTransactionDelete = (transactionId) => {
        if (window.confirm('Удалить эту транзакцию?')) {
            apiClient.delete(`/transactions/${transactionId}/`).then(fetchData).catch(() => notifier.error("Ошибка удаления"));
        }
    };
    
    const handleEditTransactionClick = (t) => {
        setSelectedTransaction(t);
        setIsTransactionModalOpen(true);
    };

    const handleTransactionUpdate = () => {
        fetchData();
        setIsTransactionModalOpen(false);
    };

    if (loading && !client) return <Box sx={{display: 'flex', justifyContent: 'center', my: 5}}><CircularProgress /></Box>;
    if (!client) return <Typography>Клиент не найден. <Link to="/clients">Назад к списку</Link></Typography>;

    return (
        <Box>
            <Button component={Link} to="/clients" sx={{ mb: 2 }}>&larr; Назад к списку клиентов</Button>
            {isEditing ? (
                <Paper elevation={3} component="form" onSubmit={(e) => { e.preventDefault(); handleSave(); }} sx={{ p: 3 }}>
                    <Typography variant="h2" gutterBottom>Редактирование клиента</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12}><TextField label="Имя" name="name" value={formData.name} onChange={handleInputChange} fullWidth required autoFocus /></Grid>
                        <Grid item xs={12} md={6}><TextField label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} fullWidth /></Grid>
                        <Grid item xs={12} md={6}><TextField label="Телефон" name="phone" value={formData.phone} onChange={handleInputChange} fullWidth /></Grid>
                        <Grid item xs={12}><MobileDatePicker label="День рождения" value={formData.birthday} onChange={handleDateChange} slotProps={{ textField: { fullWidth: true, margin: "normal" } }} /></Grid>
                        <Grid item xs={12}><TextField label="Заметки" name="notes" value={formData.notes} onChange={handleInputChange} fullWidth multiline rows={4} /></Grid>
                    </Grid>
                    <Collapse in={!!editError}><Alert severity="error" sx={{ mt: 2 }}>{editError}</Alert></Collapse>
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button onClick={() => setIsEditing(false)}>Отмена</Button>
                        <Button type="submit" variant="contained">Сохранить</Button>
                    </Box>
                </Paper>
            ) : (
                <Box>
                    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                            <Box>
                                <Typography variant="h2">{client.name}</Typography>
                                <FormControl variant="standard" sx={{ minWidth: 150, mt: 1 }}>
                                    <Select value={client.status} onChange={handleStatusChange} renderValue={(value) => <StatusChip status={value} />} disableUnderline>
                                        <MenuItem value="POT">Потенциальный</MenuItem><MenuItem value="INP">В работе</MenuItem><MenuItem value="DON">Завершено</MenuItem><MenuItem value="CAN">Отказ</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt:1 }}>
                                <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setIsEditing(true)}>Редактировать</Button>
                                <Button variant="contained" color="error" startIcon={<DeleteIcon />} onClick={handleDelete}>Удалить</Button>
                            </Box>
                        </Box>
                        <Typography sx={{ mt: 2 }}><strong>Email:</strong> {client.email || 'не указан'}</Typography>
                        <Typography><strong>Телефон:</strong> {client.phone || 'не указан'}</Typography>
                        <Typography><strong>День рождения:</strong> {client.birthday ? new Date(client.birthday).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : 'не указан'}</Typography>
                        <Box sx={{ mt: 1 }}><Typography component="div"><strong>Заметки:</strong> <pre style={{ fontFamily: 'inherit', margin: 0, whiteSpace: 'pre-wrap' }}>{client.notes || 'нет'}</pre></Typography></Box>
                    </Paper>

                    <Box sx={{ mb: 3 }}><TimeTracker clientId={id} onTimerStop={handleTimerStop} /></Box>
                    
                    <Grid container spacing={3}>
                        <Grid item xs={12} lg={6}>
                            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                                <Typography variant="h3" gutterBottom>Финансовая история</Typography>
                                <AddTransactionForm clientId={id} onTransactionAdded={handleTransactionAdded} />
                                <TableContainer sx={{ mt: 2 }}>
                                    <Table size="small">
                                        <TableHead><TableRow><TableCell>Дата</TableCell><TableCell>Описание</TableCell><TableCell align="right">Сумма</TableCell><TableCell></TableCell></TableRow></TableHead>
                                        <TableBody>
                                            {transactions.map(t => (
                                                <TableRow key={t.id}>
                                                    <TableCell>{new Date(t.transaction_date).toLocaleDateString('ru-RU')}</TableCell>
                                                    <TableCell>{t.description}</TableCell>
                                                    <TableCell align="right" sx={{ color: t.transaction_type === 'INC' ? 'success.light' : 'error.light' }}>{t.transaction_type === 'INC' ? '+' : '-'} {parseFloat(t.amount).toFixed(2)}</TableCell>
                                                    <TableCell align="right">
                                                        <IconButton size="small" onClick={() => handleEditTransactionClick(t)}><EditIcon fontSize="small" /></IconButton>
                                                        <IconButton size="small" onClick={() => handleTransactionDelete(t.id)}><DeleteIcon fontSize="small" /></IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                {transactions.length === 0 && <Typography variant="body2" sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>Транзакций пока нет.</Typography>}
                            </Paper>
                             <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                                <Typography variant="h3" gutterBottom>История учета времени</Typography>
                                <TableContainer><Table size="small">
                                    <TableHead><TableRow><TableCell>Дата</TableCell><TableCell>Описание</TableCell><TableCell align="right">Длительность</TableCell></TableRow></TableHead>
                                    <TableBody>
                                        {timeEntries.map(entry => (
                                            <TableRow key={entry.id}>
                                                <TableCell>{new Date(entry.start_time).toLocaleDateString('ru-RU')}</TableCell>
                                                <TableCell>{entry.description || "–"}</TableCell>
                                                <TableCell align="right">{formatDuration(entry.duration_seconds)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table></TableContainer>
                                {timeEntries.length === 0 && <Typography variant="body2" sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>Записей времени нет.</Typography>}
                            </Paper>
                        </Grid>
                        <Grid item xs={12} lg={6}>
                            <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                                <Typography variant="h3" gutterBottom>История взаимодействий</Typography>
                                <AddInteractionForm clientId={id} onInteractionAdded={handleInteractionAdded} />
                                <List sx={{ mt: 2 }}>
                                    {interactions.map((item, index) => (
                                        <React.Fragment key={item.id}>
                                            <ListItem alignItems="flex-start">
                                                <ListItemText
                                                    primary={`${item.get_interaction_type_display || item.interaction_type} - ${new Date(item.interaction_date).toLocaleString('ru-RU')}`}
                                                    secondary={<Typography variant="body2" color="text.secondary" sx={{whiteSpace: 'pre-wrap'}}>{item.description}</Typography>}
                                                />
                                            </ListItem>
                                            {index < interactions.length - 1 && <Divider component="li" />}
                                        </React.Fragment>
                                    ))}
                                </List>
                                {interactions.length === 0 && <Typography variant="body2" sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>Взаимодействий не было.</Typography>}
                            </Paper>
                        </Grid>
                    </Grid>
                </Box>
            )}

            {isTransactionModalOpen && (<TransactionModal isOpen={isTransactionModalOpen} onClose={() => setIsTransactionModalOpen(false)} onSave={handleTransactionUpdate} transaction={selectedTransaction} />)}
        </Box>
    );
}

export default ClientDetailPage;