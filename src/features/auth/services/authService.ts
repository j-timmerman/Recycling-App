import { supabase } from '../../../lib/supabaseClient';

/** Thin wrappers over supabase.auth that throw on error instead of returning `{ error }`. */
export const authService = {
  async signInWithPassword(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  // With email confirmation enabled, no session is returned until the user clicks the emailed link.
  async signUpWithPassword(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        // Read from raw_user_meta_data by the profile-creation trigger (supabase/migrations/202608310000_create_profiles.sql); key must stay `full_name`.
        data: fullName ? { full_name: fullName } : undefined,
      },
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },
};
