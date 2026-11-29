import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from './PageLoader';

export function ProtectedRoute() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <PageLoader />;
  }
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
