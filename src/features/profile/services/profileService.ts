import { supabase } from '../../../lib/supabaseClient';
import type { Profile } from '../../../types/database';

/** Profile queries; each throws on Supabase errors. */
export const profileService = {
  /** Returns the profile for an auth user, or null if none exists. */
  async getByAuthUserId(authUserId: string) {
    const { data, error } = await supabase
      .from('recycling_app_user_profiles')
      .select('*')
      .eq('auth_user_id', authUserId)
      .maybeSingle();
    if (error) throw error;
    return data as Profile | null;
  },

  /** Returns `{ id }` of the profile with this username, or null; useful for availability checks. */
  async getByUsername(username: string) {
    const { data, error } = await supabase
      .from('recycling_app_user_profiles')
      .select('id')
      .eq('username', username)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  /** Updates the profile by profile id (not auth id) and returns the updated row. Only username is editable. */
  async updateProfile(profileId: string, updates: Partial<Pick<Profile, 'username'>>) {
    const { data, error } = await supabase
      .from('recycling_app_user_profiles')
      .update(updates)
      .eq('id', profileId)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },
};
