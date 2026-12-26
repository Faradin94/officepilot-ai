import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

const TABS = [
  { name: 'dashboard', label: 'Home', color: palette.blue },
  { name: 'meetings', label: 'Meet', color: palette.violet },
  { name: 'email', label: 'Mail', color: palette.pink },
  { name: 'tasks', label: 'Tasks', color: palette.green },
  { name: 'more', label: 'More', color: palette.amber },
] as const;

/** Floating pill tab bar matching approved Template 5. */
export default function TabsLayout() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state }) => (
        <View
          style={[
            styles.bar,
            {
              backgroundColor: theme.tabBar,
              borderColor: theme.border,
              shadowColor: theme.shadow,
              bottom: Math.max(insets.bottom, 12) + 6,
            },
          ]}>
          {TABS.map((tab, i) => {
            const focused = state.index === i;
            return (
              <Pressable
                key={tab.name}
                onPress={() => router.push(`/(tabs)/${tab.name}` as never)}
                style={[styles.tab, focused && { backgroundColor: theme.tabActiveBg }]}>
                <View style={[styles.dot, { backgroundColor: tab.color }]} />
                <Text style={[styles.label, { color: focused ? theme.primary : theme.textSecondary }]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}>
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="meetings" />
      <Tabs.Screen name="email" />
      <Tabs.Screen name="tasks" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 6,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: radius.pill, gap: 3 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  label: { fontSize: 13, fontWeight: '700' },
});
