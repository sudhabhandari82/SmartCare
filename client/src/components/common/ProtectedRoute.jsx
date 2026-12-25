import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';

/**
 * Reusable route guard enforcing authentication and optional role checks.
 */
function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, isInitialized, role } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="route-loading-screen" role="status" aria-live="polite">
        <Loader2 size={28} className="spin-icon" aria-hidden="true" />
        <span>Verifying your session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPathForRole(role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
