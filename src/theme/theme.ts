'use client';

import { createTheme } from '@mui/material/styles';
import { plusJakartaSans } from '@/app/fonts';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F4C81',
      light: '#3B6FA0',
      dark: '#0A355B',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#475569',
    },
    background: {
      default: '#F4F6F9',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    divider: '#E2E8F0',
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: `${plusJakartaSans.style.fontFamily}, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    subtitle1: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: '#E2E8F0',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        fullWidth: true,
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          '& fieldset': {
            borderColor: '#CBD5E1',
          },
          '&:hover fieldset': {
            borderColor: '#94A3B8',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        sizeLarge: {
          paddingTop: 11,
          paddingBottom: 11,
          fontSize: '0.95rem',
        },
      },
    },
  },
});

export default theme;
