import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { useAuth } from '@/store/auth';
import { useAppTheme } from '@/theme/useAppTheme';

export default function RootLayout() {
  const theme = useAppTheme();
  const initialise = useAuth((s) => s.initialise);
  useEffect(() => {
    initialise();
  }, [initialise]);
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="reports" options={{ headerShown: true, title: 'Daily Reports' }} />
        <Stack.Screen name="risk" options={{ headerShown: true, title: 'Risk Intelligence' }} />
        <Stack.Screen name="profile" options={{ headerShown: true, title: 'Profile' }} />
        <Stack.Screen name="settings" options={{ headerShown: true, title: 'Settings' }} />
      </Stack>
    </>
  );
}
