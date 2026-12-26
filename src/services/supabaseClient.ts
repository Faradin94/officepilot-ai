/**
 * Supabase client (Phase 5, code-first).
 *
 * The app ships ONLY the anon public key, which is safe because Row Level
 * Security (supabase/rls_policies.sql) restricts every row to its owner.
 * NEVER put a service_role key or LLM API key in the app or .env.
 *
 * Until the owner creates his Supabase project and fills .env, the client
 * is null and the app runs in Demo Mode — honestly labelled everywhere.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

function looksConfigured(u?: string, k?: string): boolean {
  if (!u || !k) return false;
  if (u.includes('YOUR-PROJECT') || u.includes('your-project')) return false;
  if (k.includes('your-anon') || k.length < 20) return false;
  return /^https:\/\/.+\.supabase\.co\/?$/.test(u);
}

export const isSupabaseConfigured: boolean = looksConfigured(url, anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const NOT_CONFIGURED_ERROR =
  'Supabase not configured — Demo Mode only. Follow supabase/SETUP_GUIDE.md to connect your project.';
