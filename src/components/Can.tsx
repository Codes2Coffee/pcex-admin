import { useAuth } from './AuthProvider';

type CanProps = {
  I: string | string[];
  any?: boolean;
  children: React.ReactNode;
};

export default function Can({ I, any = false, children }: CanProps) {
  const { permissions, currentUser } = useAuth();

  const hasPermission =
    currentUser?.super_user ||
    (Array.isArray(I)
      ? any
        ? I.some((perm) => permissions?.includes(perm))
        : I.every((perm) => permissions?.includes(perm))
      : permissions?.includes(I));

  if (!hasPermission) {
    return null;
  }

  return <>{children}</>;
}
