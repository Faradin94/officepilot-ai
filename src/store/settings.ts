import { create } from 'zustand';

export type ThemePreference = 'system' | 'light' | 'dark';
export type AiMode = 'demo' | 'live';

type SettingsState = {
  themePreference: ThemePreference;
  aiMode: AiMode;
  notifications: boolean;
  setThemePreference: (p: ThemePreference) => void;
  setAiMode: (m: AiMode) => void;
  setNotifications: (v: boolean) => void;
};

export const useSettings = create<SettingsState>((set) => ({
  themePreference: 'system',
  aiMode: 'demo',
  notifications: true,
  setThemePreference: (themePreference) => set({ themePreference }),
  setAiMode: (aiMode) => set({ aiMode }),
  setNotifications: (notifications) => set({ notifications }),
}));
