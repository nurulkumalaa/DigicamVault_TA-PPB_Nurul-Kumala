export const ALL_VIBES = '__ALL__';

export const VIBE_CATEGORIES = [
  'Y2K Flash',
  'Warm Retro',
  'Cold Tone',
  'Night Street',
  'Golden Hour',
  'Soft Pastel',
];

const VIBE_STYLES = {
  'Y2K Flash': { bg: '#FBE3EF', text: '#9D2D63', dot: '#E96AA5' },
  'Warm Retro': { bg: '#FCEBD5', text: '#9A4A0F', dot: '#D97706' },
  'Cold Tone': { bg: '#E3ECF7', text: '#2E5A8A', dot: '#6C9BCF' },
  'Night Street': { bg: '#E6E4F2', text: '#4B3F82', dot: '#7C6CC4' },
  'Golden Hour': { bg: '#FDF0CE', text: '#8A6314', dot: '#E0A82E' },
  'Soft Pastel': { bg: '#E8F1E7', text: '#3F6B4F', dot: '#82AE8F' },
};

const DEFAULT_VIBE_STYLE = { bg: '#F1EDE4', text: '#5B5850', dot: '#9A958A' };

export function getVibeStyle(vibe) {
  return VIBE_STYLES[vibe] ?? DEFAULT_VIBE_STYLE;
}
