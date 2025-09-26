import { createTheme, alpha, lighten, darken } from '@mui/material/styles';

// Material You 3 inspired theme helper
// This implementation focuses on the tonal tokens used in MD3 (primary, primaryContainer, onPrimary, surface, surfaceVariant, surfaceTint)
// and applies component overrides to better match the MU3 look (rounded containers, tonal buttons, subtle elevation layers).
export function createAppTheme(seedColor = '#6750A4', { mode = 'dark' } = {}) {
  const primary = seedColor;

  // Tonal palette approximation using simple lighten/darken operations.
  // For a perfect MD3 tonal palette you would use the official Material Color Utilities.
  const primaryContainer = lighten(primary, 0.36);
  const onPrimary = '#ffffff';
  const onPrimaryContainer = darken(primaryContainer, 0.8);

  // Surfaces tuned for dark/light modes
  const surface = mode === 'dark' ? '#0B1020' : '#FFFFFF';
  const surfaceVariant = mode === 'dark' ? '#0F1626' : '#F2F1F4';
  const onSurface = mode === 'dark' ? '#E6EDF3' : '#111827';

  // Surface tint (used in MD3 to apply subtle primary overlay on surfaces)
  const surfaceTint = alpha(primary, 0.12);

  const palette = {
    mode,
    primary: { main: primary, contrastText: onPrimary },
    primaryContainer: { main: primaryContainer, contrastText: onPrimaryContainer },
    surface: { main: surface },
    surfaceVariant: { main: surfaceVariant },
    background: { default: surface, paper: surfaceVariant },
    text: { primary: onSurface, secondary: mode === 'dark' ? '#9AA4B2' : '#6B7280' },
    divider: alpha(onSurface, mode === 'dark' ? 0.06 : 0.12),
    tonalOffset: 0.2,
  };

  const theme = createTheme({
    palette,
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: ['Inter', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'].join(','),
      h1: { fontWeight: 700 },
      h2: { fontWeight: 600 },
      body1: { fontSize: '1rem' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: `
          :root {
            --md-sys-color-primary: ${primary};
            --md-sys-color-primary- container: ${primaryContainer};
            --md-sys-surface: ${surface};
            --md-sys-surface-variant: ${surfaceVariant};
            --md-sys-surface-tint: ${surfaceTint};
          }
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { background: ${surface}; color: ${onSurface}; }
        `,
      },
      MuiPaper: {
        styleOverrides: {
          root: (props) => ({
            backgroundImage: 'none',
            borderRadius: 12,
            // apply subtle surface tint on elevated surfaces in dark mode
            ...(mode === 'dark' && props.elevation > 0 ? { backgroundBlendMode: 'overlay' } : {}),
          }),
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { background: 'transparent', boxShadow: 'none', backdropFilter: 'blur(6px)' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: 28, padding: '10px 18px', fontWeight: 600 },
          contained: {
            backgroundColor: `var(--md-sys-color-primary)`,
            color: onPrimary,
            boxShadow: 'none',
            '&:hover': { backgroundColor: darken(primary, 0.06) },
          },
          outlined: {
            borderColor: alpha(primary, 0.16),
            '&:hover': { backgroundColor: alpha(primary, mode === 'dark' ? 0.06 : 0.04) },
          },
          text: { color: primary },
        }
      },
      MuiListItemButton: {
        styleOverrides: {
          root: { borderRadius: 12, padding: '10px 12px', '&.Mui-selected': { backgroundColor: primaryContainer, color: onPrimary } }
        }
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 18 } } },
      MuiFilledInput: {
        styleOverrides: {
          root: { backgroundColor: surface, border: `1px solid ${alpha(onSurface, 0.06)}`, borderRadius: 12 },
          input: { padding: '14px 12px' }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: { borderRadius: 14, boxShadow: '0 6px 18px rgba(2,6,23,0.6)' }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 10, fontWeight: 600 }
        }
      },
      MuiSpeedDial: { styleOverrides: { root: { '& .MuiFab-primary': { backgroundColor: primary } } } },
    }
  });

  // Expose some helper tokens on the theme for convenience
  theme.md = {
    primary,
    primaryContainer,
    onPrimary,
    surface,
    surfaceVariant,
    surfaceTint,
  };

  return theme;
}

// Default export: тема по умолчанию (seed близок к MD3 purple)
const defaultTheme = createAppTheme('#6750A4', { mode: 'dark' });
export default defaultTheme;