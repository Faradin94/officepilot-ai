import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components/ui';
import { palette, radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

const SLIDES = [
  { letter: 'M', color: palette.blue, title: 'Meetings, handled', body: 'Paste meeting notes and get a summary, decisions and action items with owners and deadlines.' },
  { letter: 'E', color: palette.pink, title: 'Email, understood', body: 'Long emails become a short summary with urgent asks highlighted and a professional reply draft.' },
  { letter: '✓', color: palette.green, title: 'Nothing invented', body: 'Missing owners or deadlines are flagged for you — OfficePilot never guesses dates or commitments.' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  return (
    <Screen>
      <View style={styles.topRow}>
        <Text style={[typography.bodyBold, { color: theme.primary }]}>OfficePilot AI</Text>
        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={12}>
          <Text style={[typography.bodyBold, { color: theme.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>
      <View style={[styles.art, { backgroundColor: slide.color }]}>
        <Text style={styles.artLetter}>{slide.letter}</Text>
      </View>
      <Text style={[typography.title, { color: theme.text, textAlign: 'center' }]}>{slide.title}</Text>
      <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center', lineHeight: 23, fontSize: 16 }]}>
        {slide.body}
      </Text>
      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <View key={s.title} style={[styles.dot, { backgroundColor: i === index ? theme.primary : theme.border, width: i === index ? 28 : 10 }]} />
        ))}
      </View>
      <PrimaryButton
        label={last ? 'Get Started' : 'Next'}
        onPress={() => (last ? router.replace('/(auth)/login') : setIndex(index + 1))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  art: { height: 280, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', marginVertical: spacing.xl },
  artLetter: { color: '#FFFFFF', fontSize: 110, fontWeight: '800' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: spacing.lg },
  dot: { height: 10, borderRadius: 5 },
});
