import { PropsWithChildren } from 'react';
import { useAuth } from './AuthProvider';
import Login from '@/pages/auth/Login';
import PageLoader from './PageLoader';
import Maintenance from '@/pages/Maintenance';

type ProtectedRouteProps = PropsWithChildren;

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { currentUser, loading } = useAuth();
  const maintenance = true;

  if(maintenance){
    return <Maintenance/>
  }

  if (loading) {
    return <PageLoader />;
  }

  if (!currentUser) {
    return <Login />;
  }

  return <>{children}</>;
}
