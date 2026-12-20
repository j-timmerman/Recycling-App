import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { authService } from '../services/authService';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  /** True until the initial session lookup finishes; `session` is null meanwhile. */
  loading: boolean;
  signInWithPassword: typeof authService.signInWithPassword;
  signUpWithPassword: typeof authService.signUpWithPassword;
  signOut: () => Promise<void>;
}

// Null default lets useAuth detect usage outside AuthProvider.
export const AuthContext = createContext<AuthContextValue | null>(null);
