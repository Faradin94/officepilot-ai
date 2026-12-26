import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

/** Branded splash / entry. Auto-continues to onboarding, or tap Get Started. */
export default function SplashScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  useEffect(() => {
    const t = setTimeout(() => router.replace('/onboarding'), 2200);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <LinearGradient colors={[...theme.heroGradient]} style={styles.root}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>O</Text>
      </View>
      <Text style={styles.name}>OfficePilot AI</Text>
      <Text style={styles.tagline}>Your Intelligent Office{'\n'}Productivity Assistant</Text>
      <View style={styles.buttonWrap}>
        <PrimaryButton label="Get Started" secondary onPress={() => router.replace('/onboarding')} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  logo: {
    width: 104, height: 104, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontSize: 54, fontWeight: '800' },
  name: { color: '#FFFFFF', fontSize: 38, fontWeight: '800', marginTop: spacing.md },
  tagline: { color: 'rgba(255,255,255,0.9)', fontSize: 17, textAlign: 'center', lineHeight: 24 },
  buttonWrap: { alignSelf: 'stretch', marginTop: spacing.xl },
});
