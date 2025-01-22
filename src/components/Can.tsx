import { useAuth } from './AuthProvider';

type CanProps = {
  I: string | string[];
  any?: boolean;
  children: React.ReactNode;
};

export default function Can({ I, any = false, children }: CanProps) {
  const { permissions } = useAuth();

  const flattenPermissions = (obj: Record<string, any>): string[] => {
    return Object.values(obj).flatMap((value) =>
      typeof value === 'object' ? flattenPermissions(value) : value,
    );
  };

  const flattenedPermissions = permissions
    ? flattenPermissions(permissions)
    : [];

  const hasPermission = Array.isArray(I)
    ? any
      ? I.some((perm) => flattenedPermissions.includes(perm))
      : I.every((perm) => flattenedPermissions.includes(perm))
    : flattenedPermissions.includes(I);

  if (!hasPermission) {
    return null;
  }

  return <>{children}</>;
}
