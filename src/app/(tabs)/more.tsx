import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, DemoBadge, Screen, moduleColors } from '@/components/ui';
import { spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

const LINKS = [
  { letter: 'R', title: 'Daily Reports', subtitle: 'Daily / weekly management reports', color: moduleColors.reports, href: '/reports' },
  { letter: 'R', title: 'Risk Intelligence', subtitle: 'Delays, blockers, follow-ups', color: moduleColors.risk, href: '/risk' },
  { letter: 'P', title: 'Profile', subtitle: 'Your demo profile and stats', color: moduleColors.insights, href: '/profile' },
  { letter: 'S', title: 'Settings', subtitle: 'Theme, AI mode, notifications', color: moduleColors.meetings, href: '/settings' },
] as const;

export default function MoreScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={[typography.title, { color: theme.text, fontSize: 26 }]}>More</Text>
        <DemoBadge />
      </View>
      {LINKS.map((link) => (
        <Pressable key={link.title} onPress={() => router.push(link.href)}>
          <Card style={styles.row}>
            <View style={[styles.tile, { backgroundColor: link.color }]}>
              <Text style={styles.tileLetter}>{link.letter}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={[typography.bodyBold, { color: theme.text, fontSize: 17 }]}>{link.title}</Text>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>{link.subtitle}</Text>
            </View>
            <Text style={{ color: theme.textSecondary, fontSize: 22 }}>›</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 84 },
  tile: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tileLetter: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
});
