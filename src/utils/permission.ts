export type Permissions = {
  [module: string]: {
    [action: string]: string;
  };
};


type HasPermissionProps = {
  I: string | string[];
  any?: boolean;
  permissions?: Permissions
};

/**
 * Checks whether the user has the required permissions.
 * @param {HasPermissionProps} props - The permission requirements.
 * @returns {boolean} - True if the user has the required permissions, otherwise false.
 */
export function hasPermission({ I, any = false, permissions }: HasPermissionProps): boolean {

  const flattenPermissions = (obj: Record<string, any>): string[] => {
    return Object.values(obj).flatMap((value) =>
      typeof value === 'object' ? flattenPermissions(value) : value,
    );
  };

  const flattenedPermissions = permissions
    ? flattenPermissions(permissions)
    : [];

  if (Array.isArray(I)) {
    return any
      ? I.some((perm) => flattenedPermissions.includes(perm))
      : I.every((perm) => flattenedPermissions.includes(perm));
  }

  return flattenedPermissions.includes(I);
}
