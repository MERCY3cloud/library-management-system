import { Navigate, useLocation } from 'react-router-dom';

function hasValidStoredToken() {
  try {
    const token = localStorage.getItem('access_token');
    if (!token) return false;

    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const encodedPayload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(encodedPayload));
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!hasValidStoredToken()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
