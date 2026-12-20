import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabaseClient';
import { useAuth } from '../../auth/hooks/useAuth';
import type { Profile } from '../../../types/database';

/**
 * Current user's profile, cached by React Query under ['profile', authUserId].
 * `profile` is null when signed out or no row exists; `isLoading` is true only while
 * the first fetch is pending. `setProfile` writes a fresh row into the cache after an edit.
 */
export function useProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user,
    // Role/username change rarely; longer than the global default to avoid refetching on every mount.
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recycling_app_user_profiles')
        .select('id, username, role, created_at')
        .eq('auth_user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });

  const setProfile = (updated: Profile) => {
    queryClient.setQueryData(['profile', user?.id], updated);
  };

  return {
    profile: query.data ?? null,
    isAdmin: query.data?.role === 'admin',
    isLoading: query.isPending,
    setProfile,
  };
}
