import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useIsAuthenticated } from '../hooks/useAuth';

export default function ProtectedRoute() {
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
