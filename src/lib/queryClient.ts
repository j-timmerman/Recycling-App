import { QueryClient } from '@tanstack/react-query';

/** App-wide React Query defaults; individual hooks may override them. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Avoids refetch flicker when switching tabs; mutations invalidate relevant keys explicitly.
      refetchOnWindowFocus: false,
      // Default of 3 retries makes failures (e.g. RLS denials) slow to surface.
      retry: 1,
    },
  },
});