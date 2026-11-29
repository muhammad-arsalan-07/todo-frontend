import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from './PageLoader';

export function PublicOnlyRoute() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <PageLoader />;
  }
  if (status === 'authenticated') {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
