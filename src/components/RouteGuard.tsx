import { PropsWithChildren } from 'react';
import { useAuth } from './AuthProvider';
import Accessdenied from '@/pages/Accessdenied';

type RouteGuardProps = PropsWithChildren & {
  requiredPermission: string | string[];
  any?: boolean; // OR (true) or AND (false) logic for multiple permissions
};

export default function RouteGuard({
  children,
  requiredPermission,
  any = true, // Default to OR logic
}: RouteGuardProps) {
  const { permissions = [], currentUser } = useAuth();

  // If user is super user, bypass permission check
  if (currentUser?.super_user) {
    return <>{children}</>;
  }

  // Convert single permission to array for uniform handling
  const requiredPermissions = Array.isArray(requiredPermission)
    ? requiredPermission
    : [requiredPermission];

  // Check permissions based on the logic type (OR/AND)
  const hasPermission = any
    ? requiredPermissions.some((perm) => permissions?.includes(perm)) // OR logic
    : requiredPermissions.every((perm) => permissions?.includes(perm)); // AND logic

  if (!hasPermission) {
    return <Accessdenied />;
  }

  return <>{children}</>;
}
