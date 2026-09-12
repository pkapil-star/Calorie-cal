import { Platform } from 'react-native';

/**
 * CalTrack design tokens. The light palette is the source of truth — it matches
 * the product designs. The dark palette mirrors its roles.
 */
export const Colors = {
  light: {
    background: '#F6F6F2',
    surface: '#FFFFFF',
    surfaceAlt: '#F0F0EB',
    surfaceSunken: '#EDEDE7',

    brand: '#2F5E45',
    brandDeep: '#27503A',
    brandSoft: '#E4EDE7',
    onBrand: '#FFFFFF',

    text: '#1A1C1A',
    textSecondary: '#83867F',
    textTertiary: '#A6A9A1',

    border: '#E6E6DF',
    track: '#E9E9E2',

    protein: '#3A6B4F',
    carbs: '#8A7B2A',
    fat: '#A34A33',

    barWithin: '#4F7F62',
    barWithinSoft: '#7FA88E',
    barElevated: '#A34A33',
    barOngoing: '#C8D5CB',

    // Retained for components that still read the old key names.
    tint: '#2F5E45',
    accent: '#2F5E45',
    warning: '#8A7B2A',
    danger: '#A34A33',
    icon: '#83867F',
    tabIconDefault: '#83867F',
    tabIconSelected: '#2F5E45',
    cardShadow: 'rgba(26,28,26,0.06)',
  },
  dark: {
    background: '#101210',
    surface: '#1B1E1B',
    surfaceAlt: '#242823',
    surfaceSunken: '#2A2E29',

    brand: '#5E9C76',
    brandDeep: '#4C8562',
    brandSoft: '#22362A',
    onBrand: '#0E140F',

    text: '#F0F2EC',
    textSecondary: '#989B92',
    textTertiary: '#74776F',

    border: '#2C302B',
    track: '#2C302B',

    protein: '#6FAE86',
    carbs: '#C2AE58',
    fat: '#D67C60',

    barWithin: '#6FAE86',
    barWithinSoft: '#4E7F60',
    barElevated: '#D67C60',
    barOngoing: '#3A423B',

    tint: '#5E9C76',
    accent: '#5E9C76',
    warning: '#C2AE58',
    danger: '#D67C60',
    icon: '#989B92',
    tabIconDefault: '#989B92',
    tabIconSelected: '#5E9C76',
    cardShadow: 'rgba(0,0,0,0.4)',
  },
};

export type Palette = (typeof Colors)['light'];

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const Spacing = {
  screen: 20,
  card: 16,
  gap: 12,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
