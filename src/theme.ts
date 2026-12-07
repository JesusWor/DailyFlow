import { useColorScheme } from 'react-native';
import { useStore } from './store';

const dark = {
  dark: true,
  background: ['#0B1020', '#141233', '#0B1020'] as const,
  glowA: '#8B7CFF',
  glowB: '#39C6E6',
  glass: 'rgba(255,255,255,0.07)',
  border: 'rgba(255,255,255,0.14)',
  track: 'rgba(255,255,255,0.12)',
  text: '#F4F5FF',
  muted: '#A9B0CC',
  primary: '#8B7CFF',
  onPrimary: '#0B1020',
  accent: '#39C6E6',
  success: '#3DD9A4',
  warning: '#FFB454',
  danger: '#FF8A98',
};

const light: Omit<typeof dark, 'background'> & { background: readonly [string, string, string] } = {
  dark: false,
  background: ['#F5F6FC', '#ECEAFF', '#F5F6FC'],
  glowA: '#B9AEFF',
  glowB: '#9BE4F3',
  glass: 'rgba(255,255,255,0.62)',
  border: 'rgba(117,100,232,0.18)',
  track: 'rgba(60,50,120,0.12)',
  text: '#171D31',
  muted: '#565D7A',
  primary: '#7564E8',
  onPrimary: '#FFFFFF',
  accent: '#159DBA',
  success: '#0E8A63',
  warning: '#B86A00',
  danger: '#C2304A',
};

export function useTheme() {
  const system = useColorScheme();
  const theme = useStore((s) => s.settings.theme);
  return (theme === 'system' ? system : theme) === 'light' ? light : dark;
}

/** Colores que el usuario puede dar a una actividad. */
export const ACTIVITY_COLORS = [
  '#8B7CFF',
  '#39C6E6',
  '#3DD9A4',
  '#A3C644',
  '#FFB454',
  '#FF7A8A',
  '#F27BD0',
  '#5B9DFF',
];
