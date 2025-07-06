export type HasPermissionProps = {
  I: string | string[];
  any?: boolean;
  permissions?: string[];
};

/**
 * Checks whether the user has the required permissions.
 * @param {HasPermissionProps} props - The permission requirements.
 * @returns {boolean} - True if the user has the required permissions, otherwise false.
 */
export function hasPermission({ I, any = false, permissions = [] }: HasPermissionProps): boolean {
  if (Array.isArray(I)) {
    return any
      ? I.some((perm) => permissions?.includes(perm))
      : I.every((perm) => permissions?.includes(perm));
  }

  if (typeof I === 'string') {
    return permissions?.includes(I);
  }

  return false;
}
