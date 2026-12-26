import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { palette, radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

/** Pearl gradient page background (Template 5) with scroll. */
export function Screen({ children, padded = true }: { children: ReactNode; padded?: boolean }) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={[...theme.backgroundGradient]} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[styles.scroll, padded && styles.padded, { paddingTop: insets.top + spacing.md }]}
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </LinearGradient>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, shadowColor: theme.shadow, borderColor: theme.border },
        style,
      ]}>
      {children}
    </View>
  );
}

export function Badge({ label, tone = 'success' }: { label: string; tone?: 'success' | 'danger' | 'warning' | 'info' }) {
  const theme = useAppTheme();
  const map = {
    success: [theme.successBg, theme.success],
    danger: [theme.dangerBg, theme.danger],
    warning: [theme.warningBg, theme.warning],
    info: [theme.tabActiveBg, theme.primary],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function DemoBadge() {
  return <Badge label="● DEMO MODE" tone="success" />;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  secondary,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const theme = useAppTheme();
  if (secondary) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={[styles.button, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, opacity: disabled ? 0.5 : 1 }]}>
        <Text style={[typography.bodyBold, { color: theme.primary }]}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ opacity: disabled ? 0.5 : 1 }}>
      <LinearGradient colors={[...theme.heroGradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.button}>
        <Text style={[typography.bodyBold, { color: '#FFFFFF' }]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  const theme = useAppTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[typography.heading, { color: theme.text }]}>{title}</Text>
      {action ? <Text style={[typography.bodyBold, { color: theme.primary }]}>{action}</Text> : null}
    </View>
  );
}

/** Blue->violet gradient hero with productivity score + progress ring (Template 5). */
export function GradientHero() {
  const theme = useAppTheme();
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <LinearGradient colors={[...theme.heroGradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={styles.flex}>
        <Text style={styles.heroLabel}>Productivity Score</Text>
        <Text style={styles.heroScore}>86%</Text>
        <Text style={styles.heroSub}>8 pending · 3 due today · 2 at risk</Text>
      </View>
      <View style={styles.ringWrap}>
        <Svg width={92} height={92}>
          <Circle cx={46} cy={46} r={r} stroke="rgba(255,255,255,0.35)" strokeWidth={10} fill="none" />
          <Circle
            cx={46}
            cy={46}
            r={r}
            stroke="#FFFFFF"
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c}`}
            strokeDashoffset={`${c * (1 - 0.86)}`}
            rotation={-90}
            origin="46,46"
          />
        </Svg>
        <Text style={styles.ringText}>86</Text>
      </View>
    </LinearGradient>
  );
}

export function ModuleCard({
  letter,
  title,
  subtitle,
  color,
  onPress,
}: {
  letter: string;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  return (
    <Pressable onPress={onPress} style={styles.moduleWrap}>
      <Card style={styles.moduleCard}>
        <View style={[styles.iconTile, { backgroundColor: color }]}>
          <Text style={styles.iconLetter}>{letter}</Text>
        </View>
        <Text style={[typography.bodyBold, { color: theme.text, fontSize: 17 }]}>{title}</Text>
        <Text style={[typography.caption, { color: theme.textSecondary }]}>{subtitle}</Text>
      </Card>
    </Pressable>
  );
}

export const moduleColors = {
  meetings: palette.blue,
  email: palette.pink,
  tasks: palette.green,
  reports: palette.amber,
  risk: palette.red,
  insights: palette.violet,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 130 },
  padded: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 3,
  },
  badge: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  badgeText: { fontSize: 12, fontWeight: '800' },
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  hero: { borderRadius: radius.xl, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', minHeight: 168 },
  heroLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 15 },
  heroScore: { color: '#FFFFFF', fontSize: 52, fontWeight: '800', marginVertical: 4 },
  heroSub: { color: 'rgba(255,255,255,0.92)', fontSize: 14, fontWeight: '600' },
  ringWrap: { alignItems: 'center', justifyContent: 'center' },
  ringText: { position: 'absolute', color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  moduleWrap: { flex: 1 },
  moduleCard: { gap: 4, minHeight: 132, justifyContent: 'center' },
  iconTile: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  iconLetter: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
});
