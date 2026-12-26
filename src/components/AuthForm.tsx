import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { signIn, signUp } from '@/services/authService';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { useAuth } from '@/store/auth';
import { radius, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { Card, DemoBadge, PrimaryButton, Screen } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Phase 5 auth: real Supabase sign-in/sign-up when configured.
 * When not configured, the primary button shows an honest notice and
 * "Continue in Demo Mode" works exactly as before.
 */
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const theme = useAppTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const setDemoMode = useAuth((s) => s.setDemoMode);

  const enterDemo = () => {
    setDemoMode(true);
    router.replace('/(tabs)/dashboard');
  };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (mode === 'register' && name.trim().length < 2) e.name = 'Please enter your name.';
    if (!EMAIL_RE.test(email.trim())) e.email = 'Please enter a valid email address.';
    if (password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (mode === 'register' && confirm !== password) e.confirm = 'Passwords do not match.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (!isSupabaseConfigured) {
      setNotice(
        'Supabase is not connected yet, so real accounts are unavailable. ' +
          'Use "Continue in Demo Mode" — everything works with sample data. ' +
          'See supabase/SETUP_GUIDE.md to connect your free project.',
      );
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res =
        mode === 'register'
          ? await signUp(email, password, name)
          : await signIn(email, password);
      if (!res.ok) {
        setNotice(res.error ?? 'Something went wrong. Please try again.');
        return;
      }
      if (res.needsEmailConfirmation) {
        setNotice(
          'Account created. Please confirm your email from your inbox, then log in.',
        );
        return;
      }
      setDemoMode(false);
      router.replace('/(tabs)/dashboard');
    } finally {
      setBusy(false);
    }
  };

  const field = (
    label: string,
    value: string,
    set: (v: string) => void,
    error?: string,
    secure?: boolean,
    keyboard?: 'email-address' | 'default',
  ) => (
    <View>
      <Text style={[typography.bodyBold, { color: theme.text, marginBottom: 6 }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={set}
        secureTextEntry={secure}
        keyboardType={keyboard ?? 'default'}
        autoCapitalize="none"
        placeholder={label}
        placeholderTextColor={theme.textSecondary}
        style={[styles.input, { color: theme.text, backgroundColor: theme.surfaceMuted, borderColor: error ? theme.danger : theme.border }]}
      />
      {error ? <Text style={[typography.caption, { color: theme.danger, marginTop: 4 }]}>{error}</Text> : null}
    </View>
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[typography.title, { color: theme.text }]}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </Text>
        <DemoBadge />
      </View>
      <Text style={[typography.body, { color: theme.textSecondary }]}>
        {isSupabaseConfigured
          ? 'Sign in to sync your tasks, meetings and reports securely.'
          : 'Supabase is not connected yet — explore everything in Demo Mode.'}
      </Text>
      <Card style={styles.form}>
        {mode === 'register' ? field('Full name', name, setName, errors.name) : null}
        {field('Email', email, setEmail, errors.email, false, 'email-address')}
        {field('Password', password, setPassword, errors.password, true)}
        {mode === 'register' ? field('Confirm password', confirm, setConfirm, errors.confirm, true) : null}
        {notice ? (
          <Text style={[typography.body, { color: theme.warning }]}>{notice}</Text>
        ) : null}
        <PrimaryButton
          label={busy ? 'Please wait…' : mode === 'login' ? 'Log In' : 'Create Account'}
          disabled={busy}
          onPress={submit}
        />
        <PrimaryButton label="Continue in Demo Mode" secondary onPress={enterDemo} />
      </Card>
      <Pressable
        onPress={() => router.replace(mode === 'login' ? '/(auth)/register' : '/(auth)/login')}
        style={styles.switchRow}>
        <Text style={[typography.body, { color: theme.textSecondary }]}>
          {mode === 'login' ? 'New to OfficePilot? ' : 'Already have an account? '}
          <Text style={{ color: theme.primary, fontWeight: '700' }}>{mode === 'login' ? 'Register' : 'Log in'}</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  form: { gap: spacing.md },
  input: { minHeight: 56, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.md, fontSize: 16 },
  switchRow: { alignItems: 'center', paddingVertical: spacing.md },
});
