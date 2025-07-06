import { PropsWithChildren } from 'react';
import { useAuth } from './AuthProvider';
import Login from '@/pages/auth/Login';
import PageLoader from './PageLoader';

type ProtectedRouteProps = PropsWithChildren;

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!currentUser) {
    return <Login />;
  }

  return <>{children}</>;
}
