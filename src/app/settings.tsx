import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Badge, Card, Screen, SectionTitle } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { useSettings, type ThemePreference } from '@/store/settings';
import { radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

function Segmented<T extends string>({
  options,
  value,
  onChange,
  disabledValues,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
  disabledValues?: T[];
}) {
  const theme = useAppTheme();
  return (
    <View style={[styles.segmented, { backgroundColor: theme.surfaceMuted }]}>
      {options.map((o) => {
        const active = o.value === value;
        const disabled = disabledValues?.includes(o.value);
        return (
          <Pressable
            key={o.value}
            disabled={disabled}
            onPress={() => onChange(o.value)}
            style={[styles.segment, active && { backgroundColor: theme.surface }, disabled && { opacity: 0.45 }]}>
            <Text style={[typography.bodyBold, { color: active ? theme.primary : theme.textSecondary }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useAppTheme();
  const { themePreference, setThemePreference, aiMode, notifications, setNotifications } = useSettings();
  const configured = useAuth((s) => s.configured);
  const user = useAuth((s) => s.user);
  return (
    <Screen>
      <Text style={[typography.title, { color: theme.text, fontSize: 26 }]}>Settings</Text>

      <SectionTitle title="Appearance" />
      <Card>
        <Text style={[typography.body, { color: theme.textSecondary, marginBottom: spacing.md }]}>
          Pearl light theme with matching dark mode.
        </Text>
        <Segmented<ThemePreference>
          options={[
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
          value={themePreference}
          onChange={setThemePreference}
        />
      </Card>

      <SectionTitle title="AI Mode" />
      <Card>
        <View style={styles.row}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>Current mode</Text>
          <Badge label={aiMode === 'demo' ? '● DEMO MODE' : 'LIVE AI'} tone="success" />
        </View>
        <Text style={[typography.body, { color: theme.textSecondary, marginVertical: spacing.md }]}>
          Demo Mode runs the on-device engine with clearly labelled simulated outputs. Live AI is
          ready — it needs Supabase + API key setup (Phase 5) — so it stays disabled until configured
          and is never silently substituted.
        </Text>
        <Segmented
          options={[
            { label: 'Demo', value: 'demo' },
            { label: 'Live AI', value: 'live' },
          ]}
          value={aiMode}
          onChange={() => undefined}
          disabledValues={['live']}
        />
      </Card>

      <SectionTitle title="Account & Sync" />
      <Card>
        <View style={styles.row}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>Supabase connection</Text>
          <Badge
            label={configured ? '● CONNECTED' : 'NOT CONFIGURED — DEMO MODE'}
            tone={configured ? 'success' : 'warning'}
          />
        </View>
        <Text style={[typography.body, { color: theme.textSecondary, marginTop: spacing.sm }]}>
          {configured
            ? user
              ? `Signed in as ${user.email ?? 'your account'}. Your data syncs privately (Row Level Security).`
              : 'Connected. Sign in from Profile to sync your tasks and history.'
            : 'Add your project URL + anon key to .env (see supabase/SETUP_GUIDE.md) to enable accounts and sync. Demo Mode works fully without it.'}
        </Text>
      </Card>

      <SectionTitle title="Notifications" />
      <Card>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={[typography.bodyBold, { color: theme.text }]}>Task reminders</Text>
            <Text style={[typography.caption, { color: theme.textSecondary }]}>Local preference only in Phase 3</Text>
          </View>
          <Switch value={notifications} onValueChange={setNotifications} />
        </View>
      </Card>

      <Card>
        <Text style={[typography.bodyBold, { color: theme.text }]}>OfficePilot AI</Text>
        <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 4 }]}>
          Version 1.0.0 · Phase 5 Supabase code · Template 5 Pearl iOS
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  segmented: { flexDirection: 'row', borderRadius: radius.pill, padding: 4 },
  segment: { flex: 1, minHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
