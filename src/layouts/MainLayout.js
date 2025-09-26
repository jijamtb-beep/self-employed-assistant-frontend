// Файл: frontend/src/layouts/MainLayout.js (Исправленная версия с импортами)

import React, { useState } from 'react';
import { Routes, Route, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { 
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, AppBar, Toolbar, IconButton,
  Typography, CssBaseline, Menu, MenuItem, Tooltip, Avatar, Dialog, DialogContent, DialogTitle
} from '@mui/material';

import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AddCardIcon from '@mui/icons-material/AddCard';

// --- ИСПРАВЛЕНИЕ: ВОТ НЕДОСТАЮЩИЕ ИМПОРТЫ ИКОНОК ---
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import PaidIcon from '@mui/icons-material/Paid';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PaletteIcon from '@mui/icons-material/Palette';

import { useThemeSelector } from '../context/ThemeContext';

import DashboardPage from '../pages/DashboardPage';
import ClientListPage from '../pages/ClientListPage';
import ClientDetailPage from '../pages/ClientDetailPage';
import FinancePage from '../pages/FinancePage';
import CalendarPage from '../pages/CalendarPage';
import TrackerPage from '../pages/TrackerPage';
import IssueDetailPage from '../pages/IssueDetailPage';
import AddClientForm from '../components/AddClientForm';
import AddTransactionForm from '../components/AddTransactionForm';

const drawerWidth = 240;

function MainLayout({ onLogout }) {
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const { selectThemeColor } = useThemeSelector();

    const [anchorEl, setAnchorEl] = useState(null);
    const themeMenuOpen = Boolean(anchorEl);

    const [clientModalOpen, setClientModalOpen] = useState(false);
    const [transactionModalOpen, setTransactionModalOpen] = useState(false);

    const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
    const handleThemeMenuClick = (event) => setAnchorEl(event.currentTarget);
    const handleThemeMenuClose = () => setAnchorEl(null);

    const handleThemeSelect = (color) => {
        selectThemeColor(color);
        handleThemeMenuClose();
    };

    const handleClientAdded = (newClient) => {
      setClientModalOpen(false);
      navigate(`/client/${newClient.id}`);
    };
    const handleTransactionAdded = () => {
      setTransactionModalOpen(false);
    };

    const drawerItems = [
      { text: 'Главная', icon: <DashboardIcon />, path: '/dashboard' },
      { text: 'Клиенты', icon: <PeopleIcon />, path: '/clients' },
      { text: 'Трекер', icon: <AddCardIcon />, path: '/tracker' },
      { text: 'Финансы', icon: <PaidIcon />, path: '/finance' },
      { text: 'Календарь', icon: <CalendarMonthIcon />, path: '/calendar' },
    ];
    
    const actions = [
      { icon: <AddCardIcon />, name: 'Транзакция', handler: () => setTransactionModalOpen(true) },
      { icon: <PersonAddIcon />, name: 'Клиент', handler: () => setClientModalOpen(true) },
    ];

    const drawer = (
        <div>
            <Toolbar />
            <List sx={{ p: 1 }}>
                {drawerItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton component={NavLink} to={item.path} sx={{ borderRadius: 3, '&.active': { backgroundColor: 'primary.main', color: 'primary.contrastText', '& .MuiListItemIcon-root': { color: 'primary.contrastText' }, '&:hover': { backgroundColor: 'primary.dark' } } }}>
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
                 <ListItem disablePadding>
                    <ListItemButton onClick={onLogout} sx={{ borderRadius: 3 }}>
                      <ListItemIcon><LogoutIcon /></ListItemIcon>
                      <ListItemText primary="Выход" />
                    </ListItemButton>
                </ListItem>
            </List>
        </div>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                <Toolbar>
                    <IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}><MenuIcon /></IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>CRM Ассистент</Typography>
                    <Tooltip title="Сменить тему">
                      <IconButton onClick={handleThemeMenuClick} sx={{ p: 0 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}><PaletteIcon fontSize="small" /></Avatar>
                      </IconButton>
                    </Tooltip>
                    <Menu anchorEl={anchorEl} open={themeMenuOpen} onClose={handleThemeMenuClose}>
                      <MenuItem onClick={() => handleThemeSelect('blue')}>
                        <Box sx={{ width: 18, height: 18, bgcolor: '#79B8FF', borderRadius: '50%', mr: 1 }} /> Синий
                      </MenuItem>
                      <MenuItem onClick={() => handleThemeSelect('green')}>
                        <Box sx={{ width: 18, height: 18, bgcolor: '#76D5A2', borderRadius: '50%', mr: 1 }} /> Зеленый
                      </MenuItem>
                      <MenuItem onClick={() => handleThemeSelect('purple')}>
                        <Box sx={{ width: 18, height: 18, bgcolor: '#D4B5FF', borderRadius: '50%', mr: 1 }} /> Фиолетовый
                      </MenuItem>
                      <MenuItem onClick={() => handleThemeSelect('pink')}>
                        <Box sx={{ width: 18, height: 18, bgcolor: '#FFB0C8', borderRadius: '50%', mr: 1 }} /> Розовый
                      </MenuItem>
                      <MenuItem onClick={() => handleThemeSelect('orange')}>
                        <Box sx={{ width: 18, height: 18, bgcolor: '#FFB86C', borderRadius: '50%', mr: 1 }} /> Оранжевый
                      </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>
            <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}><Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}>{drawer}</Drawer><Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }} open>{drawer}</Drawer></Box>
            <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}>
                <Toolbar />
                <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/clients" element={<ClientListPage />} />
              <Route path="/client/:id" element={<ClientDetailPage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/tracker" element={<TrackerPage />} />
              <Route path="/tracker/issue/:id" element={<IssueDetailPage />} />
                </Routes>
            </Box>
            <SpeedDial ariaLabel="SpeedDial for quick actions" sx={{ position: 'fixed', bottom: 32, right: 32 }} icon={<SpeedDialIcon />}>
              {actions.map((action) => (<SpeedDialAction key={action.name} icon={action.icon} tooltipTitle={action.name} onClick={action.handler}/>))}
            </SpeedDial>
            <Dialog open={clientModalOpen} onClose={() => setClientModalOpen(false)}><DialogTitle>Добавить нового клиента</DialogTitle><DialogContent><AddClientForm onClientAdded={handleClientAdded} /></DialogContent></Dialog>
            <Dialog open={transactionModalOpen} onClose={() => setTransactionModalOpen(false)}><DialogTitle>Добавить транзакцию</DialogTitle><DialogContent><AddTransactionForm onTransactionAdded={handleTransactionAdded} /></DialogContent></Dialog>
        </Box>
    );
}

export default MainLayout;