import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { useAuth } from '../features/auth/hooks/useAuth';

/** Layout route that renders child routes only for signed-in users; others go to /login. */
export function ProtectedRoute() {
  const { session, loading } = useAuth();
  const location = useLocation();

  // Session is restored asynchronously; redirecting before it resolves would bounce signed-in users.
  if (loading) {
    return <Center h="100vh"><Loader /></Center>;
  }
  // `from` lets the login page send the user back after signing in.
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}