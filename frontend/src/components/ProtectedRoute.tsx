import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type ProtectedRouteProps = {
  adminOnly?: boolean;
};

export default function ProtectedRoute({ adminOnly = false }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>; // Show loading spinner/page
  }

  if (!user) {
    // If user is not logged in, redirect to login
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    // If user is logged in but NOT an admin, redirect to homepage
    return <Navigate to="/" replace />;
  }

  // If all checks pass, show the requested page
  return <Outlet />;
}