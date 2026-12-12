// "Karma" tasarım yönü: açık mavi ve beyaz, ferah bir palet.
// Başlıklarda DM Serif Display, metinlerde Inter.

export const colors = {
  background: '#FFFFFF',
  surface: '#F4F9FD',
  primarySoft: '#EAF4FB',
  primary: '#7FB8E0',
  primaryStrong: '#3F7FAF',
  text: '#1C2B36',
  textMuted: '#6B7C88',
  border: '#DCE8F1',
} as const;

export const fonts = {
  heading: 'DMSerifDisplay_400Regular',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
} as const;
