import { useColorScheme } from 'react-native';

const light = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  text: '#14171F',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  primary: '#3B5BDB',
  primaryText: '#FFFFFF',
  success: '#2F9E44',
  warning: '#F08C00',
  danger: '#E03131',
};

const dark: typeof light = {
  background: '#0F1117',
  surface: '#1A1D27',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  border: '#2A2E3B',
  primary: '#748FFC',
  primaryText: '#0F1117',
  success: '#51CF66',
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
