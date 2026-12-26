/**
 * Service-layer tests in the not-configured (Demo Mode) state:
 * no .env Supabase values exist in the test environment, so every call
 * must fail honestly — success is never faked.
 */
import { signIn, signUp } from '@/services/authService';
import { createTask, listTasks } from '@/services/dataService';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { useSettings } from '@/store/settings';
import { sampleInputs, sampleOutputs, sampleTasks } from '@/data/sampleData';

describe('Auth/data services without Supabase configured', () => {
  it('reports Supabase as not configured in test env', () => {
    expect(isSupabaseConfigured).toBe(false);
  });

  it('signIn returns an explicit error, never fake success', async () => {
    const r = await signIn('user@example.com', 'password123');
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/not configured/i);
    expect(r.session ?? null).toBeNull();
  });

  it('signUp returns an explicit error, never fake success', async () => {
    const r = await signUp('user@example.com', 'password123', 'Test User');
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/not configured/i);
  });

  it('dataService calls return honest errors', async () => {
    const list = await listTasks();
    expect(list.ok).toBe(false);
    expect(list.error).toMatch(/not configured/i);
    const created = await createTask({ title: 'Test task' });
    expect(created.ok).toBe(false);
  });
});

describe('Settings store', () => {
  beforeEach(() => {
    useSettings.setState({ themePreference: 'system', aiMode: 'demo', notifications: true });
  });

  it('defaults to system theme + Demo Mode', () => {
    const s = useSettings.getState();
    expect(s.themePreference).toBe('system');
    expect(s.aiMode).toBe('demo');
  });

  it('setters update theme, mode and notifications', () => {
    useSettings.getState().setThemePreference('dark');
    useSettings.getState().setAiMode('live');
    useSettings.getState().setNotifications(false);
    const s = useSettings.getState();
    expect(s.themePreference).toBe('dark');
    expect(s.aiMode).toBe('live');
    expect(s.notifications).toBe(false);
  });
});

describe('Sample data integrity', () => {
  it('all module sample inputs are non-empty strings', () => {
    for (const key of ['meeting', 'email', 'report', 'risk'] as const) {
      expect(typeof sampleInputs[key]).toBe('string');
      expect(sampleInputs[key].trim().length).toBeGreaterThan(30);
    }
  });

  it('sample tasks/outputs are present and well-formed', () => {
    expect(sampleTasks.length).toBeGreaterThanOrEqual(6);
    expect(sampleTasks.every((t) => t.id && t.title && t.owner && t.deadline)).toBe(true);
    for (const key of ['meeting', 'email', 'report', 'risk']) {
      expect(sampleOutputs[key].length).toBeGreaterThan(0);
    }
  });
});
