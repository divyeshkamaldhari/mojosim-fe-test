'use client'

import { useMemo, type ReactNode } from 'react'

import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'

type MuiThemeProviderProps = Readonly<{
  children: ReactNode
}>

export default function MuiThemeProvider({ children }: MuiThemeProviderProps) {
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: 'light',
          primary: {
            main: '#00B093',
            contrastText: '#FFFFFF',
          },
          secondary: {
            main: '#FF063C',
            contrastText: '#FFFFFF',
          },
          background: {
            default: '#FFFFFF',
            paper: '#FFFFFF',
          },
          text: {
            primary: '#171717',
            secondary: '#5B5D63',
          },
        },
        shape: {
          borderRadius: 10,
        },
        typography: {
          fontFamily: 'var(--font-lota), var(--font-outfit), sans-serif',
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              ':root': {
                colorScheme: 'light',
              },
            },
          },
          MuiButton: {
            defaultProps: {
              color: 'primary',
              variant: 'contained',
              disableElevation: true,
            },
            styleOverrides: {
              root: {
                textTransform: 'none',
                borderRadius: 10,
                fontWeight: 600,
              },
            },
          },
          MuiTextField: {
            defaultProps: {
              color: 'primary',
              variant: 'outlined',
            },
          },
          MuiOutlinedInput: {
            styleOverrides: {
              root: {
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#00B093',
                },
              },
            },
          },
          MuiAppBar: {
            defaultProps: {
              color: 'transparent',
              elevation: 0,
            },
          },
          MuiTabs: {
            styleOverrides: {
              indicator: {
                backgroundColor: '#00B093',
              },
            },
          },
          MuiChip: {
            defaultProps: {
              color: 'primary',
            },
          },
          MuiSwitch: {
            styleOverrides: {
              switchBase: {
                '&.Mui-checked': {
                  color: '#00B093',
                },
                '&.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: '#00B093',
                },
              },
            },
          },
        },
      }),
    []
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
