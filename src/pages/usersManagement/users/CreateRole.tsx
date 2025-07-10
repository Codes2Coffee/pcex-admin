import { useAuth } from '@/components/AuthProvider';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import {
  Box,
  Button,
  Center,
  Checkbox,
  Divider,
  Drawer,
  Grid,
  Group,
  Loader,
  Text,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChecks } from '@tabler/icons-react';
import { QueryObserverResult, RefetchOptions } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

interface Props {
  opened: boolean;
  close: () => void;
  editId?: string;
  refetch: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<any, Error>>;
}

function CreateRole({ close, opened, editId, refetch }: Props) {
  const { permissions, currentUser } = useAuth();
  console.log('myPerm', permissions, ' && ', currentUser);
  const { data: permissionData, isLoading } = useGet('/admin/permission', [
    'getAdminPermissions',
  ]);

  const { data: editData } = useGet(
    `/admin/role/${editId}`,
    ['getRoleById'],
    undefined,
    !!editId,
  );
  console.log('EDIT', editData, editId);
  const { mutate, isPending } = usePost('/admin/role');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/role/${editId}`,
  );
  const form = useForm<{
    name: string;
    permissions: string[];
  }>({
    initialValues: {
      name: '',
      permissions: [],
    },
    validate: {
      name: (val) => (!val ? 'Required.' : null),
      permissions: (val) =>
        !val || val.length < 1 ? 'Select at least one permission.' : null,
    },
  });

  useEffect(() => {
    if (editId && editData) {
      form.setFieldValue('name', editData?.name ?? '');
      form.setFieldValue('permissions', editData?.permissions ?? []);
    }
  }, [editData, editId]);

  // Filter permissions data based on user's permissions if not super admin
  const filteredPermissionData = useMemo(() => {
    if (!permissionData) return {};

    if (currentUser?.super_user) {
      return permissionData; // Super admin sees all permissions
    }

    // Create a Set for faster permission checking
    const userPermissionsSet = new Set(permissions || []);

    const filtered: Record<string, any> = {};

    Object.entries(permissionData).forEach(([group, groupPermissions]) => {
      const filteredGroup: Record<string, string> = {};

      Object.entries(groupPermissions as Record<string, string>).forEach(
        ([action, permission]) => {
          if (userPermissionsSet.has(permission)) {
            filteredGroup[action] = permission;
          }
        },
      );

      if (Object.keys(filteredGroup).length > 0) {
        filtered[group] = filteredGroup;
      }
    });

    return filtered;
  }, [permissionData, currentUser?.super_user, permissions]);

  const handleCheckboxChange = (checked: boolean, value: string) => {
    form.setFieldValue(
      'permissions',
      checked
        ? [...form.values.permissions, value]
        : form.values.permissions.filter((permission) => permission !== value),
    );
  };
  const handleToggleSelectAll = () => {
    const allPermissions = Object.values(filteredPermissionData).flatMap(
      (group: any) => Object.values(group) as string[],
    );

    const allSelected =
      form.values.permissions.length === allPermissions.length;
    form.setFieldValue('permissions', allSelected ? [] : allPermissions);
  };

  const isAllSelected = useMemo(() => {
    const allPermissions = Object.values(filteredPermissionData).flatMap(
      (group: any) => Object.values(group) as string[],
    );
    return form.values.permissions.length === allPermissions.length;
  }, [form.values.permissions, filteredPermissionData]);

  const handleSubmit = (values: any) => {
    if (editId) {
      return update(values, {
        onSuccess: () => {
          successNotification('Role updated successfully');
          refetch();
          close();
          form.reset();
        },
        onError: () => {
          errorNotification('Something went wrong while updating role.');
        },
      });
    }
    mutate(values, {
      onSuccess: () => {
        successNotification('Role created successfully');
        refetch();
        close();
        form.reset();
      },
      onError: () => {
        errorNotification('Something went wrong while creating role.');
      },
    });
  };
  return (
    <Drawer
      onClose={() => {
        close();
        form.reset();
      }}
      opened={opened}
      title={
        <Text size="lg" fw={500}>
          {editId ? 'Edit Role' : 'Create Role'}
        </Text>
      }
      size={'sm'}
      position="right"
      overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
    >
      <Divider />
      <TextInput
        mt={'md'}
        required
        label="Role Name"
        {...form.getInputProps('name')}
        placeholder="Enter Role Name"
      />
      <Group justify="flex-end" mt={'md'}>
        <Button
          variant="subtle"
          rightSection={<IconChecks />}
          onClick={handleToggleSelectAll}
        >
          {isAllSelected ? 'Unselect All' : 'Select All'}
        </Button>
      </Group>
      {isLoading ? (
        <Center>
          <Loader color="phBlue.9" type="dots" />
        </Center>
      ) : (
        <form
          onSubmit={(event) =>
            form.onSubmit(() => handleSubmit(form.values))(event)
          }
        >
          {Object.entries(filteredPermissionData)?.map(
            ([key, value]: any, index) => {
              return (
                <Box key={index} mb="md" mt={'md'}>
                  <Text style={{ textTransform: 'capitalize' }} fw={700}>
                    {key === 'transport'
                      ? 'Transport Manifest'
                      : key.replace(/_/g, ' ')}
                  </Text>

                  <Grid mt="sm">
                    {Object.entries(value as Record<string, string>).map(
                      ([action, permission]) => {
                        const formattedAction = action.replace(/_/g, ' ');
                        return (
                          <Grid.Col span={6} key={value}>
                            <Checkbox
                              key={value}
                              label={
                                formattedAction.charAt(0).toUpperCase() +
                                formattedAction.slice(1).toLowerCase()
                              }
                              checked={form.values.permissions.includes(
                                permission,
                              )}
                              onChange={(event) =>
                                handleCheckboxChange(
                                  event.currentTarget.checked,
                                  permission,
                                )
                              }
                            />
                          </Grid.Col>
                        );
                      },
                    )}
                  </Grid>
                </Box>
              );
            },
          )}
          {form.errors?.permissions && (
            <Text c={'red'}>{form.errors?.permissions}</Text>
          )}

          <Divider mt={'md'} />
          <Group grow gap={10} mt={'lg'}>
            <Button
              variant="outline"
              color="defaultBlue.9"
              onClick={() => {
                close();
                form.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              loading={isPending || updatePending}
            >
              Save
            </Button>
          </Group>
        </form>
      )}
    </Drawer>
  );
}

export default CreateRole;
