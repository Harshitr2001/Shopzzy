import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '../hooks/useSession.js';
import { ErrorState } from './ErrorState.jsx';
import { Loader } from './Loader.jsx';

export const RequireAuth = ({ role }) => {
  const { user, isChecking, error, retry } = useSession();
  const location = useLocation();

  if (isChecking) return <Loader />;
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
};

export const GuestOnly = () => {
  const { user, isChecking } = useSession();
  const location = useLocation();

  if (isChecking) return <Loader />;
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
};
