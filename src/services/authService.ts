/**
 * Authentication service (Phase 5).
 * Every call returns a typed result; when Supabase is not configured the
 * error is explicit — success is never faked.
 */
import type { Session, User } from '@supabase/supabase-js';

import { NOT_CONFIGURED_ERROR, isSupabaseConfigured, supabase } from './supabaseClient';

export type AuthResult = {
  ok: boolean;
  error?: string;
  session?: Session | null;
  user?: User | null;
  /** True when sign-up succeeded but email confirmation is still pending. */
  needsEmailConfirmation?: boolean;
};

const notConfigured = (): AuthResult => ({ ok: false, error: NOT_CONFIGURED_ERROR });

export async function signUp(
  email: string,
  password: string,
  fullName: string,
): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return notConfigured();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    session: data.session,
    user: data.user,
    needsEmailConfirmation: !data.session,
  };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return notConfigured();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, session: data.session, user: data.user };
}

export async function signOut(): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return notConfigured();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, error: error.message };
  return { ok: true, session: null, user: null };
}

export async function getSession(): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) return notConfigured();
  const { data, error } = await supabase.auth.getSession();
  if (error) return { ok: false, error: error.message };
  return { ok: true, session: data.session, user: data.session?.user ?? null };
}

/** Subscribe to auth changes. Returns an unsubscribe function. */
export function onAuthStateChange(
  callback: (session: Session | null) => void,
): () => void {
  if (!isSupabaseConfigured || !supabase) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}
