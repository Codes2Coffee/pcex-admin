import { PropsWithChildren } from 'react';
import { useAuth } from './AuthProvider';
import Accessdenied from '@/pages/Accessdenied';

type RouteGuardProps = PropsWithChildren & {
  requiredPermission: string;
};

export default function RouteGuard({
  children,
  requiredPermission,
}: RouteGuardProps) {
  const { permissions = [], currentUser } = useAuth();
  const hasPermission =
    currentUser?.super_user || permissions?.includes(requiredPermission);

  if (!hasPermission) {
    return <Accessdenied />;
  }

  return <>{children}</>;
}
