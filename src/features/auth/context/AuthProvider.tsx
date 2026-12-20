import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabaseClient';
import { authService } from '../services/authService';
import { AuthContext } from './AuthContext';
import type { Session } from '@supabase/supabase-js';
import type { ReactNode } from 'react';

/** Provides Supabase session state to the app. Must sit inside QueryClientProvider. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Guards against setting state after unmount if getSession resolves late.
    let mounted = true;

    // Initial load: restores a persisted session (the listener alone may fire later).
    authService.getSession().then((s) => {
      if (!mounted) return;
      setSession(s);
      setLoading(false);
    });

    // Keeps state in sync with sign-in/out and token refresh.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    // Drop cached per-user data (profile, submissions) so the next user never sees it.
    queryClient.clear();
  }, [queryClient]);

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    signInWithPassword: authService.signInWithPassword,
    signUpWithPassword: authService.signUpWithPassword,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
