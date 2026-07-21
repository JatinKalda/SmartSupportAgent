import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../services/auth';

const RequireAuth = ({ children }) => {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
