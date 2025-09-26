// Файл: frontend/src/components/ImportContactsModal.js (Исправленная версия)

import React, { useState, useEffect, useMemo } from 'react';
import apiClient from '../api';
import { useNotifier } from '../context/NotificationContext';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, List, ListItem, ListItemText, Checkbox,
  CircularProgress, Typography, TextField, LinearProgress, Chip
} from '@mui/material';

export default function ImportContactsModal({ isOpen, onClose, onSuccess }) {
  const notifier = useNotifier();
  const [googleContacts, setGoogleContacts] = useState([]);
  const [existingClients, setExistingClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      Promise.all([
        apiClient.get('/google/contacts/'),
        apiClient.get('/clients/')         
      ])
      .then(([contactsRes, clientsRes]) => {
        setGoogleContacts(contactsRes.data);
        
        // --- ИСПРАВЛЕНИЕ ЗДЕСЬ ---
        // Извлекаем массив клиентов из `results`, если есть пагинация
        const clientsData = clientsRes.data.results || clientsRes.data || [];
        setExistingClients(clientsData);
      })
      .catch(err => {
        console.error("Failed to load data for import", err);
        notifier.error("Не удалось загрузить контакты. Попробуйте снова.");
        onClose(); 
      })
      .finally(() => setLoading(false));
    }
  }, [isOpen, notifier, onClose]);

  const existingEmails = useMemo(() => {
    // Эта строка теперь будет работать, так как existingClients - это массив
    return new Set(existingClients.map(c => c.email?.toLowerCase()));
  }, [existingClients]);

  const filteredContacts = useMemo(() => {
    return googleContacts.filter(contact =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [googleContacts, searchTerm]);

  const handleToggle = (contact) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contact)) {
      newSelected.delete(contact);
    } else {
      newSelected.add(contact);
    }
    setSelectedContacts(newSelected);
  };
  
  const handleImport = async () => {
    setIsImporting(true);
    const selectedArray = Array.from(selectedContacts);
    
    const importPromises = selectedArray.map(contact => 
      apiClient.post('/clients/', {
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || ''
      })
    );
    
    try {
      await Promise.all(importPromises);
      notifier.success(`Успешно импортировано ${selectedArray.length} клиентов!`);
      onSuccess();
      onClose();  
    } catch (err) {
      console.error("Error during import", err);
      notifier.error("Произошла ошибка во время импорта.");
    } finally {
      setIsImporting(false);
      setSelectedContacts(new Set());
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Импорт клиентов из Google Контактов</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
        ) : (
          <Box>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Поиск по имени или email..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              sx={{ mb: 2 }}
            />
            <List sx={{ maxHeight: 400, overflowY: 'auto' }}>
              {filteredContacts.map((contact, index) => {
                const isExisting = contact.email && existingEmails.has(contact.email.toLowerCase());
                return (
                  <ListItem key={index} dense button onClick={() => !isExisting && handleToggle(contact)} disabled={isExisting}>
                    <Checkbox
                      edge="start"
                      checked={selectedContacts.has(contact)}
                      tabIndex={-1}
                      disableRipple
                    />
                    <ListItemText primary={contact.name} secondary={contact.email || 'Нет email'} />
                    {isExisting && <Chip label="Уже в CRM" size="small" />}
                  </ListItem>
                );
              })}
            </List>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ position: 'relative' }}>
        {isImporting && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />}
        <Button onClick={onClose} disabled={isImporting}>Отмена</Button>
        <Button 
          onClick={handleImport} 
          variant="contained" 
          disabled={selectedContacts.size === 0 || isImporting}
        >
          Импортировать ({selectedContacts.size})
        </Button>
      </DialogActions>
    </Dialog>
  );
}