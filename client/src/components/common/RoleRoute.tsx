import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

interface RoleRouteProps {
  role: 'teacher' | 'student';
}

export default function RoleRoute({ role }: RoleRouteProps) {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== role) {
    const redirect = user.role === 'teacher' ? '/teacher' : '/student';
    return <Navigate to={redirect} replace />;
  }

  return <Outlet />;
}
