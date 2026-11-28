import { Platform } from 'react-native';

/**
 * Design tokens DigicamVault.
 * Kanvas krim hangat, tinta lembut, amber sebagai aksen utama.
 * Skala dibuat konsisten agar tampilan mobile dan web terasa satu keluarga.
 */
export const colors = {
  background: '#F8F6F1',
  backgroundDeep: '#F1ECE3',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F0E8',
  cream: '#EFE9DC',
  ink: '#1B1B22',
  inkDeep: '#121217',
  inkSoft: '#44444E',
  muted: '#8B857A',
  line: '#EAE4D8',
  lineStrong: '#DCD3C4',
  amber: '#D97706',
  amberBright: '#F2A33C',
  amberDark: '#B4660A',
  amberSoft: '#FDEFD9',
  amberGlow: '#F6C77B',
  gold: '#F2CE97',
  danger: '#B23B2E',
  dangerSoft: '#F9E8E5',
  success: '#3F6B4F',
  successSoft: '#E8F1E7',
  overlay: 'rgba(27, 27, 34, 0.45)',
  scrim: 'rgba(18, 18, 23, 0.72)',
  white: '#FFFFFF',
  black: '#000000',
};

export const fonts = {
  display: Platform.select({
    android: 'sans-serif-medium',
    web: "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
    default: undefined,
  }),
  body: Platform.select({
    android: 'sans-serif',
    web: "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
    default: undefined,
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 36,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const shadows = {
  card: {
    shadowColor: '#2A2118',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  cardHover: {
    shadowColor: '#2A2118',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.13,
    shadowRadius: 28,
    elevation: 6,
  },
  button: {
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: '#241C12',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  },
  sidebar: {
    shadowColor: '#241C12',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 4,
  },
};

export const gradients = {
  amber: ['#F2A33C', '#D97706'],
  amberSoft: ['#FDF3E3', '#F7E7CD'],
  ink: ['#2C2C36', '#16161C'],
  hero: ['#26222B', '#141118'],
  cream: ['#FBF9F4', '#F2ECE1'],
};

/** Layout responsif global. */
export const layout = {
  sidebarWidth: 272,
  contentMax: 1280,
  formMax: 860,
  detailMax: 1180,
  breakpoints: {
    tablet: 720,
    desktop: 1024,
    sidebar: 980,
    wide: 1440,
  },
};

/** Kursor pointer hanya diterapkan di web. */
export const webPointer = Platform.select({
  web: { cursor: 'pointer' },
  default: {},
});

/** Efek angkat halus saat hover (web) / press (native). */
export const hoverLift = {
  transform: [{ translateY: -2 }],
};
