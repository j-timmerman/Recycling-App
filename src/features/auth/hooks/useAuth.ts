import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/** Returns auth state and actions. Throws if called outside AuthProvider. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
