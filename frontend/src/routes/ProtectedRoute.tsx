import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { UserRole } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { roleHome } from '@/routes/navConfig';
import { LoadingState } from '@/components/common/LoadingState';

interface Props {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <LoadingState />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Responder pending approval state
  if (user.role === 'responder' && user.approved === false) {
    return (
      <div className="mx-auto max-w-lg p-8 text-center">
        <h2 className="text-xl font-semibold text-warning">Responder account pending approval</h2>
        <p className="mt-2 text-sm text-slate-400">
          Your responder account has been created but requires admin approval before you can
          access the responder portal. Please contact your agency administrator.
        </p>
      </div>
    );
  }

  // Signed-in users hitting the bare root go to their role home
  if (location.pathname === '/' && user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  return <>{children}</>;
}
