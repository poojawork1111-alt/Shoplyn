import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSkeleton from './LoadingSkeleton';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, adminUser, initialized, adminInitialized } = useSelector((s) => s.auth);
  const location = useLocation();

  if (adminOnly) {
    if (!adminInitialized) {
      return <LoadingSkeleton type="page" />;
    }
    if (!adminUser || adminUser.role !== 'admin') {
      return (
        <Navigate
          to="/admin/login"
          state={{ from: location.pathname + location.search }}
          replace
        />
      );
    }
    return children;
  }

  if (!initialized) {
    return <LoadingSkeleton type="page" />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  return children;
}
