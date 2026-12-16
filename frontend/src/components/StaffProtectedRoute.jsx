import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useStaffAuth from '../hooks/useStaffAuth.js';
import Loader from './Loader.jsx';

export default function StaffProtectedRoute() {
  const { isAuthenticated, isLoading } = useStaffAuth();
  const location = useLocation();

  if (isLoading) return <Loader fullScreen />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return <Outlet />;
}
