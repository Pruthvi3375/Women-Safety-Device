export const palette = {
  rose50: '#FFF1F2',
  rose100: '#FFE4E6',
  rose200: '#FECDD3',
  rose400: '#FB7185',
  rose500: '#F43F5E',
  rose600: '#E11D48',
  rose700: '#BE123C',
  rose900: '#881337',

  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',
  slate900: '#0F172A',
  slate950: '#020617',

  green400: '#4ADE80',
  green500: '#22C55E',
  green600: '#16A34A',

  amber400: '#FBBF24',
  amber500: '#F59E0B',
  amber600: '#D97706',

  red400: '#F87171',
  red500: '#EF4444',
  red600: '#DC2626',
  red700: '#B91C1C',

  blue500: '#3B82F6',
  purple500: '#8B5CF6',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const lightColors = {
  background: palette.slate50,
  surface: palette.white,
  surfaceSecondary: palette.slate100,
  border: palette.slate200,
  borderStrong: palette.slate300,

  textPrimary: palette.slate900,
  textSecondary: palette.slate500,
  textDisabled: palette.slate300,
  textInverse: palette.white,

  primary: palette.rose500,
  primaryDark: palette.rose600,
  primaryLight: palette.rose400,
  primarySurface: palette.rose50,

  success: palette.green500,
  successSurface: '#F0FDF4',
  warning: palette.amber500,
  warningSurface: '#FFFBEB',
  error: palette.red500,
  errorSurface: '#FEF2F2',

  overlay: 'rgba(0,0,0,0.5)',
  shadow: palette.slate900,
};

export const darkColors: typeof lightColors = {
  background: palette.slate900,
  surface: palette.slate800,
  surfaceSecondary: palette.slate700,
  border: palette.slate700,
  borderStrong: palette.slate600,

  textPrimary: palette.slate50,
  textSecondary: palette.slate400,
  textDisabled: palette.slate600,
  textInverse: palette.slate900,

  primary: palette.rose500,
  primaryDark: palette.rose600,
  primaryLight: palette.rose400,
  primarySurface: 'rgba(244,63,94,0.15)',

  success: palette.green500,
  successSurface: 'rgba(34,197,94,0.15)',
  warning: palette.amber500,
  warningSurface: 'rgba(245,158,11,0.15)',
  error: palette.red500,
  errorSurface: 'rgba(239,68,68,0.15)',

  overlay: 'rgba(0,0,0,0.7)',
  shadow: palette.black,
};

export type AppColors = typeof lightColors;
