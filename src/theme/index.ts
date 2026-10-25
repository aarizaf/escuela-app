import { useColorScheme } from 'react-native';

const light = {
  background: '#EAF5EC',
  surface: '#FFFFFF',
  text: '#14171F',
  textMuted: '#5F6B63',
  border: '#D5E4D8',
  primary: '#2E7D32',
  brand: '#1B5E20',
  track: '#E8ECE9',
  primaryText: '#FFFFFF',
  success: '#2E7D32',
  warning: '#F08C00',
  danger: '#E03131',
};

const dark: typeof light = {
  background: '#0E1A11',
  surface: '#17251B',
  text: '#F3F4F6',
  textMuted: '#9DB0A2',
  border: '#254030',
  primary: '#66BB6A',
  brand: '#A5D6A7',
  track: '#2A3B2F',
  primaryText: '#0E1A11',
  success: '#66BB6A',
  warning: '#FFA94D',
  danger: '#FF6B6B',
};

export type Colors = typeof light;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 14, lg: 20 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

export function useTheme(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}
