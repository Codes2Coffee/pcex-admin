import { PropsWithChildren } from 'react';
import { useAuth } from './AuthProvider';
import Login from '@/pages/auth/Login';
import { Loader } from '@mantine/core';

type ProtectedRouteProps = PropsWithChildren;

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { currentUser } = useAuth();
  if (currentUser === null) {
    return <Loader />;
  }
  if (!currentUser) {
    return <Login />;
  }
  return children;
}
