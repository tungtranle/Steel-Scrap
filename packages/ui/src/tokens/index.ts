// ==========================================
// SSTMS Design Tokens — From UIX_SSTMS.md
// ==========================================
// Rule: KHÔNG hardcode màu — luôn import từ đây

export const colors = {
  // Primary (Steel Blue)
  primary: {
    900: '#0D2137',
    700: '#1A4A7A',
    500: '#2A72B8',
    100: '#E8F2FA',
  },

  // Semantic
  success: '#1E7A4E',
  warning: '#D4820A',
  danger: '#C0392B',
  info: '#2A72B8',

  // Financial
  money: {
    positive: '#1E7A4E',
    negative: '#C0392B',
    neutral: '#0F1923',
  },

  // Neutral
  text: {
    primary: '#0F1923',
    secondary: '#5A7080',
    disabled: '#A0B0BF',
  },
  border: '#D0DCE6',
  bg: '#FFFFFF',
  bgSoft: '#F5F8FB',
} as const;

export const typography = {
  fontFamily: {
    sans: 'Inter',
    mono: 'IBM Plex Mono',
  },
  size: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
} as const;

export const touchTarget = {
  minimum: 48,
  recommended: 56,
  driver: 72,
} as const;
