import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Card, DemoBadge, GradientHero, ModuleCard, Screen, SectionTitle, moduleColors } from '@/components/ui';
import { demoUser, sampleTasks } from '@/data/sampleData';
import { radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

/** AI Dashboard — built to approved Template 5 "Pearl iOS". */
export default function DashboardScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const upNext = sampleTasks.filter((t) => !t.done).slice(0, 2);

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{demoUser.initials}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={[typography.body, { color: theme.textSecondary }]}>{greeting}</Text>
          <Text style={[typography.heading, { color: theme.text, fontSize: 24 }]}>{demoUser.name}</Text>
        </View>
        <DemoBadge />
      </View>

      <GradientHero />

      <Pressable onPress={() => router.push('/(tabs)/meetings')}>
        <Card style={styles.searchPill}>
          <Text style={[typography.body, { color: theme.textSecondary, fontSize: 16 }]}>
            Ask OfficePilot anything…
          </Text>
        </Card>
      </Pressable>

      <SectionTitle title="Modules" action="See all" />
      <View style={styles.gridRow}>
        <ModuleCard letter="M" title="Meetings" subtitle="Notes → actions" color={moduleColors.meetings} onPress={() => router.push('/(tabs)/meetings')} />
        <ModuleCard letter="E" title="Email" subtitle="Summary + reply" color={moduleColors.email} onPress={() => router.push('/(tabs)/email')} />
      </View>
      <View style={styles.gridRow}>
        <ModuleCard letter="T" title="Tasks" subtitle="Smart tracking" color={moduleColors.tasks} onPress={() => router.push('/(tabs)/tasks')} />
        <ModuleCard letter="R" title="Reports" subtitle="Daily / weekly" color={moduleColors.reports} onPress={() => router.push('/reports')} />
      </View>
      <View style={styles.gridRow}>
        <ModuleCard letter="R" title="Risk" subtitle="Delays + follow-up" color={moduleColors.risk} onPress={() => router.push('/risk')} />
        <ModuleCard letter="I" title="Insights" subtitle="Productivity" color={moduleColors.insights} onPress={() => router.push('/profile')} />
      </View>

      <SectionTitle title="Up next" />
      {upNext.map((task) => (
        <Card key={task.id} style={styles.taskRow}>
          <View style={[styles.radio, { borderColor: theme.primary }]} />
          <View style={styles.flex}>
            <Text style={[typography.bodyBold, { color: theme.text }]}>{task.title}</Text>
            <Text style={[typography.caption, { color: theme.textSecondary }]}>
              {task.owner} · {task.deadline.startsWith('Not specified') ? 'Deadline missing' : task.deadline}
            </Text>
          </View>
          <Badge label={task.status === 'on-track' ? 'ON TRACK' : 'AT RISK'} tone={task.status === 'on-track' ? 'success' : 'danger'} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  searchPill: { borderRadius: radius.pill, paddingHorizontal: spacing.lg, minHeight: 56, justifyContent: 'center' },
  gridRow: { flexDirection: 'row', gap: spacing.md },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2.5 },
});
