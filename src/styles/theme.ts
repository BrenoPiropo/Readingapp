// src/styles/theme.ts

export const COLORS = {
  // Backgrounds
  background: '#0D0B1E',
  cardBackground: '#16132A',
  cardBackgroundTransparent: 'rgba(22, 19, 42, 0.85)',
  surface: '#1E1A3A',
  surfaceLight: '#2A244D',

  // Primary & Neon Accent Colors
  primary: '#7F56D9',
  primaryGlow: '#9E77ED',
  secondary: '#00E5FF', // Cyber Cyan
  accent: '#FF2A85',    // Neon Pink
  success: '#00FF9D',   // Emerald / Success
  warning: '#FFB800',   // Amber / XP / Gold
  danger: '#FF385C',    // Error Red

  // Text Colors
  text: '#FFFFFF',
  textSecondary: '#A5A2C8',
  textMuted: '#686589',
  textDark: '#0B0914',

  // Borders & Dividers
  border: '#2C2554',
  borderGlow: 'rgba(127, 86, 217, 0.5)',
  borderSuccess: 'rgba(0, 255, 157, 0.4)',
  borderDanger: 'rgba(255, 56, 92, 0.4)',

  // Gradients
  gradientPrimary: ['#7F56D9', '#00E5FF'],
  gradientSuccess: ['#00FF9D', '#00E5FF'],
  gradientFire: ['#FF385C', '#FFB800'],
  gradientGold: ['#FFB800', '#FF8A00'],
};

export const SHADOWS = {
  glowPrimary: {
    shadowColor: '#7F56D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  glowSuccess: {
    shadowColor: '#00FF9D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  glowCyan: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
};
