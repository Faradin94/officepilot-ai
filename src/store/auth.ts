/**
 * Auth store (Phase 5): session state + Demo Mode flag.
 * Initialised once from the root layout. When Supabase is not configured,
 * the store simply stays in Demo Mode (session null, demoMode true).
 */
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { getSession, onAuthStateChange, signOut } from '@/services/authService';
import { isSupabaseConfigured } from '@/services/supabaseClient';

type AuthState = {
  session: Session | null;
  user: User | null;
  /** True when exploring without a real account (default until sign-in). */
  demoMode: boolean;
  configured: boolean;
  initialised: boolean;
  initialise: () => void;
  setDemoMode: (v: boolean) => void;
  signOut: () => Promise<void>;
};

let listenerStarted = false;

export const useAuth = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  demoMode: true,
  configured: isSupabaseConfigured,
  initialised: false,

  initialise: () => {
    if (get().initialised) return;
    set({ initialised: true, configured: isSupabaseConfigured });
    if (!isSupabaseConfigured) return;
    void getSession().then((res) => {
      if (res.ok) {
        set({
          session: res.session ?? null,
          user: res.user ?? null,
          demoMode: !res.session,
        });
      }
    });
    if (!listenerStarted) {
      listenerStarted = true;
      onAuthStateChange((session) => {
        set({
          session,
          user: session?.user ?? null,
          demoMode: session ? false : get().demoMode,
        });
      });
    }
  },

  setDemoMode: (demoMode) => set({ demoMode }),

  signOut: async () => {
    await signOut();
    set({ session: null, user: null, demoMode: true });
  },
}));
