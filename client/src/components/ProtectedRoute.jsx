import { Navigate, useLocation } from 'react-router-dom';
import { getAuthSession } from '../services/authSession.js';

function ProtectedRoute({ children, roles = [], loginPath = '/login' }) {
  const location = useLocation();
  const session = getAuthSession();

  if (!session || (roles.length > 0 && !roles.includes(session.claims.role))) {
    return (
      <Navigate
        to={loginPath}
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
