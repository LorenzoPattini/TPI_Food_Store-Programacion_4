import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../store/authStore';
import type { Role } from '../features/types';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const user = useAuth((state) => state.user);
  const loading = useAuth((state) => state.loading);
  const location = useLocation();

  if (loading) {
    return (
      <div className="panel mx-auto my-8 max-w-xl text-center">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}