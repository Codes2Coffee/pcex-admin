import { useAuth } from "@/components/AuthProvider";


export function usePermissions() {
  const { permissions = [], currentUser } = useAuth();

  /**
   * Checks whether the user has the required permissions or is an admin.
   * @param {string | string[]} requiredPermissions - The permission(s) to check.
   * @param {boolean} [any=true] - If true, checks if any permission matches (OR logic).
   *                              If false, checks if all permissions match (AND logic).
   * @returns {boolean} - True if the user has the required permissions or is admin.
   */
  const hasPermission = (
    requiredPermissions: string | string[],
    any: boolean = true
  ): boolean => {
    // Admin check first for performance (short-circuit)
    if (currentUser?.super_user) return true;

    if (Array.isArray(requiredPermissions)) {
      return any
        ? requiredPermissions.some((perm) => permissions?.includes(perm))
        : requiredPermissions.every((perm) => permissions?.includes(perm));
    }

    return permissions?.includes(requiredPermissions);
  };

  return { hasPermission, isAdmin: currentUser?.isAdmin };
}