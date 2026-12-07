import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router';
import { useAuth } from '../context/AuthContext';
import ForbiddenPage from '../pages/ForbiddenPage';
import type { Role } from '../types';
import { Skeleton } from './Skeleton';

export function ProtectedRoute({ roles }: { roles: Role[] }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const context = useOutletContext<unknown>();

  if (loading) return <Skeleton className="mx-auto mt-10 h-40 max-w-3xl" />;
  // Se guarda la ruta de origen para volver a ella después de iniciar sesión.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (!roles.includes(user.role)) return <ForbiddenPage />;
  return <Outlet context={context} />;
}
