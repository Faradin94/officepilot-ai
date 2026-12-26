import { useColorScheme } from 'react-native';
import { useSettings } from '@/store/settings';
import { darkTheme, lightTheme, type AppTheme } from './tokens';

export function useAppTheme(): AppTheme {
  const system = useColorScheme();
  const pref = useSettings((s) => s.themePreference);
  const scheme = pref === 'system' ? system : pref;
  return scheme === 'dark' ? darkTheme : lightTheme;
}
