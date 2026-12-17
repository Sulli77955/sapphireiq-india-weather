import React from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import WeatherApp from './WeatherApp.jsx';
import './styles.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#405de6' },
    secondary: { main: '#ffb84d' },
    background: { default: '#111a36', paper: '#ffffff' },
    text: { primary: '#17213c', secondary: '#707b96' }
  },
  typography: {
    fontFamily: '"DM Sans", "Segoe UI", sans-serif',
    button: { textTransform: 'none', fontWeight: 700 }
  },
  shape: { borderRadius: 18 },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 13 } } },
    MuiTextField: { defaultProps: { fullWidth: true } }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WeatherApp />
    </ThemeProvider>
  </React.StrictMode>
);
