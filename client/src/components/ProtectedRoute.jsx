import { Navigate, useLocation } from 'react-router-dom';

function hasValidToken() {
  try {
    const token = window.localStorage.getItem('access_token');
    if (!token) {
      return false;
    }

    const payloadPart = token.split('.')[1];
    if (!payloadPart) {
      return false;
    }
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function ProtectedRoute({ children, roles = [], loginPath = '/login' }) {
  const location = useLocation();

  let authenticatedRole = null;
  if (hasValidToken()) {
    try {
      const token = window.localStorage.getItem('access_token');
      const payloadPart = token?.split('.')[1];
      if (payloadPart) {
        const payload = JSON.parse(
          window.atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')),
        );
        authenticatedRole = payload.role;
      }
    } catch {
      authenticatedRole = null;
    }
  }

  if (!hasValidToken() || (roles.length > 0 && !roles.includes(authenticatedRole))) {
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
