// Файл: frontend/src/pages/CalendarPage.js (Исправленная версия)
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Typography, Paper, useTheme, Button, CircularProgress } from '@mui/material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useNotifier } from '../context/NotificationContext';
import apiClient from '../api';
import EventModal from '../components/EventModal';

function CalendarPage() {
  const theme = useTheme();
  const notifier = useNotifier();
  const calendarRef = useRef(null);

  const [isGoogleAuth, setIsGoogleAuth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEventInfo, setSelectedEventInfo] = useState(null);

  const checkAuthStatus = useCallback(() => {
    setIsLoading(true);
    // URL для статуса был правильным, но оставляем для консистентности
    apiClient.get('/calendar/auth/status/')
      .then(response => { setIsGoogleAuth(response.data.isAuthenticated); })
      .catch(error => { console.error("Error checking Google auth status:", error); notifier.error("Не удалось проверить статус подключения календаря."); setIsGoogleAuth(false); })
      .finally(() => { setIsLoading(false); });
  }, [notifier]);

  useEffect(() => { checkAuthStatus(); }, [checkAuthStatus]);

  const handleConnectClick = async () => {
    try {
      // --- ИСПРАВЛЕНИЕ ЗДЕСЬ ---
      // Убираем лишний сегмент /auth/ из URL. Правильный путь: /api/calendar/init/
      const response = await apiClient.get('/calendar/init/');
      window.location.href = response.data.authorization_url;
    } catch (error) { console.error("Error initiating Google auth:", error); notifier.error("Ошибка при попытке подключения к Google."); }
  };

  const fetchEvents = useCallback((fetchInfo, successCallback, failureCallback) => {
    apiClient.get('/calendar/events/', { params: { start: fetchInfo.startStr, end: fetchInfo.endStr } })
      .then(response => successCallback(response.data))
      .catch(error => {
        if (error.response?.status === 401) {
          notifier.error("Требуется повторная авторизация в Google.");
          setIsGoogleAuth(false);
        } else {
          notifier.error("Не удалось загрузить события.");
        }
        failureCallback(error);
      });
  }, [notifier]);

  const handleDateClick = (arg) => {
    setSelectedEventInfo({ start: arg.date, end: arg.date });
    setIsModalOpen(true);
  };

  const handleEventClick = (clickInfo) => {
    setSelectedEventInfo(clickInfo.event);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedEventInfo(null);
  };

  const handleSaveEvent = (eventData) => {
    const isNew = !eventData.id;
    const payload = {
        title: eventData.title,
        description: eventData.description,
        start: eventData.startTime.toISOString(),
        end: eventData.endTime.toISOString(),
    };
    
    const request = isNew
      ? apiClient.post('/calendar/events/', payload)
      : apiClient.put(`/calendar/events/${eventData.id}/`, payload);
      
    request.then(() => {
        notifier.success(isNew ? 'Событие успешно создано!' : 'Событие успешно обновлено!');
        handleModalClose();
        calendarRef.current?.getApi().refetchEvents();
    }).catch(err => {
        notifier.error("Ошибка сохранения события.");
        console.error("Error saving event:", err);
    });
  };

  const handleDeleteEvent = (eventId) => {
    apiClient.delete(`/calendar/events/${eventId}/`)
    .then(() => {
        notifier.success('Событие успешно удалено!');
        handleModalClose();
        calendarRef.current?.getApi().refetchEvents();
    }).catch(err => {
        notifier.error("Ошибка удаления события.");
        console.error("Error deleting event:", err);
    });
  };

  const renderConnectView = () => (
    <Paper elevation={0} sx={{ p: 4, textAlign: 'center', border: '1px solid', borderColor: theme.palette.outline, borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: '60vh' }}>
      <Typography variant="h5" color="text.primary">Подключите ваш Google Календарь</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '500px' }}>
        Чтобы просматривать, создавать и редактировать события, предоставьте приложению доступ к вашему основному календарю.
      </Typography>
      <Button variant="contained" size="large" onClick={handleConnectClick} sx={{ mt: 2 }}>Подключить Google Календарь</Button>
    </Paper>
  );

  const renderCalendarView = () => (
    <>
      <Paper
        elevation={0}
        sx={{
            p: { xs: 1, md: 2 }, borderRadius: 4, border: '1px solid', borderColor: theme.palette.outline, overflow: 'hidden',
            '--fc-border-color': theme.palette.outline, '--fc-daygrid-event-dot-width': '8px', '--fc-event-bg-color': theme.palette.primary.main,
            '--fc-event-border-color': 'transparent', '--fc-event-text-color': theme.palette.primary.contrastText, '--fc-today-bg-color': 'rgba(121, 184, 255, 0.1)',
            '.fc-scrollgrid': { border: 'none' }, '.fc-scrollgrid th, .fc-timegrid-axis': { backgroundColor: `${theme.palette.background.paper} !important`, border: 'none',},
            '.fc-col-header-cell-cushion': { color: theme.palette.text.secondary, fontWeight: 500, textTransform: 'uppercase', fontSize: '0.8rem' },
            '.fc-daygrid-day': { border: `1px solid ${theme.palette.outline}`, borderRadius: '12px', margin: '2px' },
            '.clickable-day': {
                cursor: 'pointer',
                transition: 'transform 0.1s ease-out, background-color 0.2s ease',
                '&:hover': { backgroundColor: 'rgba(121, 184, 255, 0.05)' },
                '&:active': { transform: 'scale(0.97)' }
            },
            '.fc-daygrid-day.fc-day-today': { backgroundColor: 'rgba(121, 184, 255, 0.1)' },
            '.fc-day-other .fc-daygrid-day-top': { opacity: 0.5 }, '.fc-button': { backgroundColor: theme.palette.surfaceVariant, color: theme.palette.onSurfaceVariant, border: 'none', boxShadow: 'none', textTransform: 'capitalize', '&:hover': { backgroundColor: theme.palette.onSurfaceVariant, color: theme.palette.surfaceVariant } },
            '.fc-button-primary:not(:disabled).fc-button-active, .fc-button-primary:not(:disabled):active': { backgroundColor: theme.palette.primary.main, color: theme.palette.primary.contrastText },
            '.fc-toolbar-title': { color: theme.palette.text.primary }, '.fc-daygrid-event': { borderRadius: '8px', padding: '2px 6px', fontWeight: 600, }
        }}
      >
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          locale="ru"
          buttonText={{ today: 'Сегодня', month: 'Месяц', week: 'Неделя', day: 'День' }}
          events={fetchEvents}
          height="auto"
          eventDisplay="block"
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', meridiem: false }}
          dayCellContent={(arg) => arg.dayNumberText.replace(/^0+/, '')}
          showNonCurrentDates={false}
          selectable={true}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          dayCellDidMount={(arg) => {
            if (!arg.el.classList.contains('fc-day-other')) {
              arg.el.classList.add('clickable-day');
            }
          }}
        />
      </Paper>
      {isModalOpen && (
        <EventModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          eventInfo={selectedEventInfo}
        />
      )}
    </>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Typography variant="h2" color="text.primary" gutterBottom>Календарь-планировщик</Typography>
      {isLoading ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><CircularProgress /></Box> : isGoogleAuth ? renderCalendarView() : renderConnectView()}
    </Box>
  );
}

export default CalendarPage;