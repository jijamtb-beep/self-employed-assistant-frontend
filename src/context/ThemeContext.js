// Файл: frontend/src/context/ThemeContext.js

import React, { createContext, useState, useMemo, useContext } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { createAppTheme } from '../theme';

const PALETTES = {
    blue: '#79B8FF',
    green: '#76D5A2',
    purple: '#D4B5FF',
    pink: '#FFB0C8',
    orange: '#FFB86C',
};

const ThemeContext = createContext();

export const CustomThemeProvider = ({ children }) => {
    const [themeColor, setThemeColor] = useState(() => localStorage.getItem('themeColor') || 'blue');

    const selectThemeColor = (color) => {
        if (!PALETTES[color]) return;
        setThemeColor(color);
        localStorage.setItem('themeColor', color);
    };

    const theme = useMemo(() => createAppTheme(PALETTES[themeColor] || PALETTES.blue), [themeColor]);

    return (
        <ThemeContext.Provider value={{ selectThemeColor, themeColor }}>
            <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
        </ThemeContext.Provider>
    );
};

export const useThemeSelector = () => useContext(ThemeContext);