/**
 * OfficePilot AI design tokens — Template 5 "Pearl iOS" (owner-approved 27 Dec 2026).
 * Pearl light background, white cards, blue->violet gradient hero, matching dark mode.
 */
export const palette = {
  blue: '#2563EB',
  violet: '#7C3AED',
  pink: '#DB2777',
  green: '#059669',
  amber: '#D97706',
  red: '#DC2626',
  teal: '#0D9488',
} as const;

export const lightTheme: AppTheme = {
  background: '#F4F7FF',
  backgroundGradient: ['#F8FAFF', '#E8EEFC'] as const,
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2FB',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  primary: palette.blue,
  accent: palette.violet,
  onPrimary: '#FFFFFF',
  success: palette.green,
  successBg: '#D1FAE5',
  warning: palette.amber,
  warningBg: '#FEF3C7',
  danger: palette.red,
  dangerBg: '#FEE2E2',
  heroGradient: ['#2563EB', '#7C3AED'] as const,
  tabBar: '#FFFFFF',
  tabActiveBg: '#DBEAFE',
  shadow: '#94A3B8',
  dark: false,
};

export const darkTheme: AppTheme = {
  background: '#0B1120',
  backgroundGradient: ['#0B1120', '#172554'],
  surface: '#1E293B',
  surfaceMuted: '#273449',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  border: '#334155',
  primary: '#60A5FA',
  accent: '#A78BFA',
  onPrimary: '#FFFFFF',
  success: '#34D399',
  successBg: '#064E3B',
  warning: '#FBBF24',
  warningBg: '#451A03',
  danger: '#F87171',
  dangerBg: '#450A0A',
  heroGradient: ['#1D4ED8', '#6D28D9'],
  tabBar: '#1E293B',
  tabActiveBg: '#1E3A8A',
  shadow: '#000000',
  dark: true,
};

export type AppTheme = {
  background: string;
  backgroundGradient: readonly [string, string];
  surface: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  accent: string;
  onPrimary: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  heroGradient: readonly [string, string];
  tabBar: string;
  tabActiveBg: string;
  shadow: string;
  dark: boolean;
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { sm: 10, md: 16, lg: 24, xl: 30, pill: 999 } as const;
export const typography = {
  title: { fontSize: 30, fontWeight: '800' as const },
  heading: { fontSize: 21, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyBold: { fontSize: 15, fontWeight: '700' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
} as const;
