import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Loader from './Loader.jsx';

export default function ProtectedRoute({ role }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Loader fullScreen />;
  if (!isAuthenticated) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace state={{ from: location }} />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}
