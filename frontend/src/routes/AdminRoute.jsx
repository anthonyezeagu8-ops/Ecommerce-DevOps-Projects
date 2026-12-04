import { Navigate, Outlet } from 'react-router-dom';
import { useIsAuthenticated, useCurrentUser } from '../hooks/useAuth';

export default function AdminRoute() {
  const isAuthenticated = useIsAuthenticated();
  const user = useCurrentUser();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;

  return <Outlet />;
}
