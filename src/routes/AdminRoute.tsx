import { Navigate, Outlet } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useProfile } from '../features/profile/hooks/useProfile';

/**
 * Layout route for admin-only pages; nest inside ProtectedRoute so a user exists.
 * This is a UI guard only; real access control must be enforced by RLS/the server.
 */
export function AdminRoute() {
  const { isAdmin, isLoading } = useProfile();
  if (isLoading) return <Center h="50vh"><Loader /></Center>;
  if (!isAdmin) return <Navigate to="/identify" replace />;
  return <Outlet />;
}