import { StyleSheet, Text, View } from 'react-native';

import { useRouter } from 'expo-router';

import { Badge, Card, DemoBadge, GradientHero, PrimaryButton, Screen, SectionTitle } from '@/components/ui';
import { demoUser, sampleTasks } from '@/data/sampleData';
import { useAuth } from '@/store/auth';
import { spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

export default function ProfileScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const signOut = useAuth((s) => s.signOut);
  const done = sampleTasks.filter((t) => t.done).length;
  const pending = sampleTasks.length - done;
  const fullName =
    (user?.user_metadata?.full_name as string | undefined) || demoUser.name;
  const initials = fullName.trim().charAt(0).toUpperCase() || demoUser.initials;
  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={[typography.heading, { color: theme.text, fontSize: 24 }]}>{fullName}</Text>
          <Text style={[typography.body, { color: theme.textSecondary }]}>
            {user ? (user.email ?? 'Signed in') : `${demoUser.role} · Demo account`}
          </Text>
        </View>
        {user ? <Badge label="● SIGNED IN" tone="success" /> : <DemoBadge />}
      </View>
      <GradientHero />
      <SectionTitle title="Your week (sample data)" />
      <View style={styles.statsRow}>
        {[
          { v: String(done), l: 'Completed' },
          { v: String(pending), l: 'Pending' },
          { v: '86%', l: 'Score' },
        ].map((s) => (
          <Card key={s.l} style={styles.statCard}>
            <Text style={[typography.title, { color: theme.primary, textAlign: 'center' }]}>{s.v}</Text>
            <Text style={[typography.caption, { color: theme.textSecondary, textAlign: 'center' }]}>{s.l}</Text>
          </Card>
        ))}
      </View>
      <Card>
        <Text style={[typography.bodyBold, { color: theme.text }]}>Account</Text>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: 6 }]}>
          {user
            ? 'Your tasks, meetings and reports sync to your private account, protected by Row Level Security — only you can see them.'
            : 'This is a demo profile. Sign in to save your tasks, meetings and reports to your private account.'}
        </Text>
        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          <Badge label={user ? 'PRIVATE ACCOUNT · RLS PROTECTED' : 'DEMO ACCOUNT'} tone="info" />
          {user ? (
            <PrimaryButton
              label="Sign Out"
              secondary
              onPress={async () => {
                await signOut();
                router.replace('/(auth)/login');
              }}
            />
          ) : (
            <PrimaryButton label="Sign In" onPress={() => router.push('/(auth)/login')} />
          )}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: { flex: 1 },
});
