import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { selectIsAdmin, selectIsAuthenticated, selectAuthStatus } from '@/store/slices/auth';

const AdminRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const status = useSelector(selectAuthStatus);

  // сессия ещё проверяется (fetchMe в процессе или ещё не стартовал) — не редиректим
  if (!isAuthenticated && (status === 'idle' || status === 'loading')) {
    return <p style={{ textAlign: 'center', padding: '40px' }}>Загрузка...</p>;
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return children;
};

export default AdminRoute;
