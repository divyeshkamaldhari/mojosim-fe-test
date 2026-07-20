import { createTheme } from '@mui/material'

// Dashboard palette — red, white, black brand.
// Red is the accent (matches the wordmark), dark ink is "positive/healthy",
// red also serves as the alert color. No green anywhere in the dashboard.
export const SIGNAL = {
  canvas: '#F6F7F8',
  paper: '#FFFFFF',
  paperAlt: '#FAFAFA',
  ink: '#0F1417',
  inkSoft: '#384047',
  inkDim: '#5B6470',
  inkFaint: '#8A93A0',
  rule: 'rgba(15, 20, 23, 0.08)',
  ruleStrong: 'rgba(15, 20, 23, 0.16)',

  // Brand accent — red (matches the mojoSim wordmark).
  brand: '#FF063C',
  brandDeep: '#C2183A',
  brandSoft: 'rgba(255, 6, 60, 0.08)',

  // Active eSIM lifecycle — brand green (distinct from ink-based "positive" used elsewhere).
  active: '#00B093',
  activeDeep: '#047857',
  activeSoft: 'rgba(0, 176, 147, 0.12)',

  // Positive/healthy state — dark ink instead of green, to keep the dashboard
  // visually inside the red/white/black brand. Reads as calm and confident.
  positive: '#0F1417',
  positiveDeep: '#000000',
  positiveSoft: 'rgba(15, 20, 23, 0.06)',

  accent: '#FF063C',
  amber: '#E08A00',
  ice: '#1565C0',

  // legacy aliases used by component files
  ink2: '#FFFFFF',
  ink3: '#F4F5F6',
  ink4: '#EBECEE',
  text: '#0F1417',
  textDim: '#5B6470',
  textFaint: '#8A93A0',
  signal: '#FF063C',
  signalSoft: 'rgba(255, 6, 60, 0.08)',
  alarm: '#FF063C',
} as const

// The whole site uses Lota Grotesque (with Outfit as a Google-hosted fallback
// for weights/styles Lota does not ship). The dashboard keeps the same font —
// no serif or mono variants — so it visually belongs to the rest of the app.
export const fontBody = 'var(--font-lota), var(--font-outfit), sans-serif'
export const fontDisplay = fontBody
export const fontMono = fontBody

export const dashboardPageStackSx = {
  minWidth: 0,
  width: '100%',
  maxWidth: '100%',
  overflowX: 'hidden',
} as const

export const dashboardTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: SIGNAL.brand, contrastText: '#FFFFFF' },
    secondary: { main: SIGNAL.accent, contrastText: '#FFFFFF' },
    background: { default: SIGNAL.canvas, paper: SIGNAL.paper },
    text: { primary: SIGNAL.ink, secondary: SIGNAL.inkDim },
    divider: SIGNAL.rule,
    success: { main: SIGNAL.brand, contrastText: '#FFFFFF' },
    warning: { main: SIGNAL.amber, contrastText: '#FFFFFF' },
    error: { main: SIGNAL.accent, contrastText: '#FFFFFF' },
    info: { main: SIGNAL.ice, contrastText: '#FFFFFF' },
  },
  // Lower base radius so every inline sx `borderRadius: N` (which multiplies
  // by this value) scales down to a tighter, less "pillowy" curve.
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: fontBody,
    h4: { fontWeight: 700, letterSpacing: '-0.015em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 },
    button: { letterSpacing: '0.01em', textTransform: 'none', fontWeight: 600 },
    overline: { letterSpacing: '0.12em' },
    caption: { letterSpacing: '0.02em' },
  },
  components: {
    MuiButton: {
      defaultProps: {
        variant: 'contained',
        color: 'primary',
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          fontSize: 13,
          fontWeight: 600,
          borderRadius: 6,
          paddingInline: 18,
          paddingBlock: 9,
          letterSpacing: '0.01em',
          textTransform: 'none',
        },
        outlined: {
          borderColor: SIGNAL.ruleStrong,
          color: SIGNAL.ink,
          backgroundColor: SIGNAL.paper,
          '&:hover': {
            borderColor: SIGNAL.brand,
            color: SIGNAL.brand,
            backgroundColor: SIGNAL.brandSoft,
          },
        },
        contained: {
          backgroundColor: SIGNAL.brand,
          color: '#FFFFFF',
          '&:hover': { backgroundColor: SIGNAL.brandDeep },
        },
        text: {
          color: SIGNAL.brand,
          '&:hover': { backgroundColor: SIGNAL.brandSoft },
        },
        sizeSmall: { paddingBlock: 6, paddingInline: 12, fontSize: 12 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: SIGNAL.inkDim,
          borderRadius: 6,
          '&:hover': { color: SIGNAL.brand, backgroundColor: SIGNAL.brandSoft },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: SIGNAL.paper,
          fontFamily: fontBody,
          fontSize: 14,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: SIGNAL.rule },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: SIGNAL.ruleStrong,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: SIGNAL.brand,
            borderWidth: 1.5,
          },
        },
        input: { color: SIGNAL.ink },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontFamily: fontBody,
          fontSize: 14,
          color: SIGNAL.inkDim,
          '&.Mui-focused': { color: SIGNAL.brand },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { fontFamily: fontBody, fontSize: 12 } },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 40, borderBottom: `1px solid ${SIGNAL.rule}` },
        indicator: { backgroundColor: SIGNAL.brand, height: 2 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontFamily: fontBody,
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: '0.01em',
          textTransform: 'none',
          minHeight: 40,
          color: SIGNAL.inkDim,
          '&.Mui-selected': { color: SIGNAL.ink },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: fontBody,
          fontSize: 12,
          fontWeight: 600,
          height: 26,
          borderRadius: 999,
        },
        outlined: { borderColor: SIGNAL.ruleStrong, color: SIGNAL.inkDim },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: { borderCollapse: 'separate', borderSpacing: 0 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${SIGNAL.rule}`,
          color: SIGNAL.ink,
          fontFamily: fontBody,
          fontSize: 14,
          padding: '14px 16px',
        },
        head: {
          color: SIGNAL.inkFaint,
          fontSize: 11,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          fontWeight: 700,
          fontFamily: fontMono,
          backgroundColor: SIGNAL.paperAlt,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 160ms ease',
          '&:hover': { backgroundColor: SIGNAL.positiveSoft },
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: SIGNAL.paper,
          border: `1px solid ${SIGNAL.rule}`,
          borderRadius: 8,
          backgroundImage: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: SIGNAL.paper,
          border: `1px solid ${SIGNAL.rule}`,
          borderRadius: 10,
        },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: SIGNAL.rule } } },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: SIGNAL.ink,
          color: '#FFFFFF',
          fontFamily: fontBody,
          fontSize: 12,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          border: `1px solid ${SIGNAL.rule}`,
          borderRadius: 6,
          fontFamily: fontBody,
        },
      },
    },
    MuiCircularProgress: { defaultProps: { color: 'primary' } },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          backgroundColor: SIGNAL.positiveSoft,
          height: 6,
          borderRadius: 999,
        },
        bar: { backgroundColor: SIGNAL.positive, borderRadius: 999 },
      },
    },
  },
})
