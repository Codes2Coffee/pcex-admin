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
  const { permissions } = useAuth();

  const hasPermission = Object.values(permissions || {}).some((group) =>
    Object.values(group).includes(requiredPermission),
  );

  if (!hasPermission) {
    return <Accessdenied />;
  }

  return <>{children}</>;
}
