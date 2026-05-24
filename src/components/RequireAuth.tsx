import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthRole } from '../types';
import { useAppContext } from '../context/AppContext';

interface RequireAuthProps {
  children: React.ReactNode;
  role: AuthRole;
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children, role }) => {
  const { user } = useAppContext();
  const location = useLocation();

  if (!user) {
    return <Navigate to={role === 'customer' ? '/login/customer' : '/login/worker'} state={{ from: location }} replace />;
  }

  if (user.role !== role) {
    const fallbackPath = user.role === 'worker' ? '/dashboard/worker' : '/dashboard/customer';
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RequireAuth;
