import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import {
  // IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
  IconUsersGroup,
  IconUserShield,
} from '@tabler/icons-react';
import { useState } from 'react';
import DynamicTable from '../../../components/DynamicTable';
import useDashboardSelector from '../../../hooks/useDashboardSelector';
import { useNavigate } from 'react-router';
import { useDisclosure } from '@mantine/hooks';
import CreateRole from './CreateRole';
import ContentWrapper from '@/components/ContentWrapper';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { formatIsoDate } from '@/utils/formatters';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';
import { PermissionAdminModules } from '@/constants/permissions';
import { hasPermission } from '@/utils/permission';
import { useAuth } from '@/components/AuthProvider';
import Can from '@/components/Can';

function Users() {
  useDashboardSelector('users');
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure(false);
  const [roleEditID, setRoleEditID] = useState('');
  const [roleDeleteID, setRoleDeleteID] = useState('');
  const [userDeleteID, setUserDeleteID] = useState('');
  const [deleteType, setDeleteType] = useState('');
  const { permissions, currentUser } = useAuth();
  //
  const [userParams, setUserParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const [roleParams, setRoleParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  //
  const {
    data: roleData,
    isLoading: roleLoading,
    refetch,
  } = useGet('/admin/role', ['getAdminRoles'], roleParams);
  const {
    data: usersData,
    isLoading: usersLoading,
    refetch: userRefetch,
  } = useGet('/admin/user', ['getAdminUsers'], userParams);

  const { mutate, isPending } = useDelete(`/admin/role/${roleDeleteID}`);
  const { mutate: deleteUser, isPending: userDeletePending } = useDelete(
    `/admin/user/${userDeleteID}`,
  );

  //
  const handleDeleteRole = (type: string) => {
    if (type === 'role') {
      mutate(
        {},
        {
          onSuccess: () => {
            successNotification('Successfully Deleted role.');
            refetch();
            deleteClose();
          },
          onError: () => {
            errorNotification('Something went wrong while deleting role.');
            deleteClose();
          },
        },
      );
    } else {
      deleteUser(
        {},
        {
          onSuccess: () => {
            successNotification('Successfully Deleted user.');
            userRefetch();
            deleteClose();
          },
        },
      );
    }
  };
  //
  const roleRows = roleData?.docs?.map((role: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{role?.name ?? ''}</Table.Td>
      <Table.Td>{formatIsoDate(role?.created_at)}</Table.Td>
      <Table.Td>
        <Menu>
          <Menu.Target>
            <ActionIcon variant="subtle" color="dark">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            <Can I={PermissionAdminModules.role.UPDATE}>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  setRoleEditID(role?._id);
                  open();
                }}
              >
                Edit
              </Menu.Item>
            </Can>

            <Can I={PermissionAdminModules.role.DELETE}>
              <Menu.Label>Danger zone</Menu.Label>
              <Menu.Item
                color="red"
                leftSection={<IconTrash size={14} />}
                onClick={() => {
                  setRoleDeleteID(role?._id);
                  setDeleteType('role');
                  deleteOpen();
                }}
              >
                Delete
              </Menu.Item>
            </Can>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const userRows = usersData?.docs?.map((user: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{user?.name ?? ''}</Table.Td>
      <Table.Td>{formatIsoDate(user?.created_at)}</Table.Td>
      <Table.Td>{user?.role_name}</Table.Td>
      <Table.Td>
        <Badge color={user?.active ? 'green' : 'red'}>
          {user?.active ? 'Active' : 'Disabled'}
        </Badge>
      </Table.Td>

      <Table.Td>
        <Menu>
          <Menu.Target>
            <ActionIcon variant="subtle" color="dark">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Can I={PermissionAdminModules.user.UPDATE}>
              <Menu.Label>Actions</Menu.Label>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit?id=${user?._id}`);
                }}
              >
                Edit
              </Menu.Item>
            </Can>

            <Menu.Label>Danger zone</Menu.Label>
            {/* <Menu.Item
              color={'orange'}
              leftSection={
                // user.canLogin ? (
                <IconCircleOff size={14} />
                // ) : (
                //   <IconCheck size={14} />
                // )
              }
            >
              {'Disable'}
            </Menu.Item> */}
            <Can I={PermissionAdminModules.user.DELETE}>
              <Menu.Item
                color="red"
                leftSection={<IconTrash size={14} />}
                onClick={() => {
                  setDeleteType('user');
                  setUserDeleteID(user?._id);
                  deleteOpen();
                }}
              >
                Delete
              </Menu.Item>
            </Can>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const handleUserColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };
  const handleRolesColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  //
  const tabConfig = [
    {
      label: 'Users',
      tabIcon: IconUsersGroup,
      data: {
        docs: usersData?.docs || [],
        totalDocs: usersData?.totalDocs,
        pagingCounter: usersData?.pagingCounter,
        totalPages: usersData?.totalPages,
        page: usersData?.page || 1,
      },
      loading: usersLoading,
      columns: [
        {
          label: 'Name',
          key: 'name',
          sortable: true,
          onSort: handleUserColumnSort,
        },
        {
          label: 'Date Created',
          key: 'dateCreated',
          sortable: true,
          onSort: handleUserColumnSort,
        },
        {
          label: 'Role',
          key: 'role',
          sortable: true,
          onSort: handleUserColumnSort,
        },
        {
          label: 'Status',
          key: 'status',
          sortable: true,
          onSort: handleUserColumnSort,
        },
        'Action',
      ],
      onSearch: (value: any) => {
        setUserParams((prev) => ({ ...prev, search: value }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: (value: any) => {
        console.log('Filter:', value);
      },
      onExport: () => {
        console.log('Export');
      },
      onAddNew:
        !currentUser?.super_user &&
        !hasPermission({
          I: PermissionAdminModules.user.CREATE,
          permissions: permissions,
        })
          ? undefined
          : () => {
              navigate('create');
            },
      emptyMessage: 'No Users Data to display.',
      setParams: setUserParams,
      params: userParams,
      rows: userRows,
      requiredPermissions: [PermissionAdminModules.user.LIST],
    },
    {
      label: 'Roles',
      tabIcon: IconUserShield,
      data: {
        docs: roleData?.docs || [],
        totalDocs: roleData?.totalDocs,
        pagingCounter: roleData?.pagingCounter,
        totalPages: roleData?.totalPages,
        page: roleData?.page || 1,
      },
      loading: roleLoading,
      columns: [
        {
          label: 'Role Name',
          key: 'roleName',
          sortable: true,
          onSort: handleRolesColumnSort,
        },
        {
          label: 'Date Created',
          key: 'dateCreated',
          sortable: true,
          onSort: handleRolesColumnSort,
        },
        'Action',
      ],
      onSearch: (value: any) => {
        setRoleParams((prev) => ({ ...prev, search: value }));
      },
      onSort: (value: any) => {
        console.log('Sort:', value);
      },
      onFilter: (value: any) => {
        console.log('Filter:', value);
      },
      onExport: () => {
        console.log('Export');
      },
      onAddNew:
        !currentUser?.super_user &&
        !hasPermission({
          I: PermissionAdminModules.role.CREATE,
          permissions: permissions,
        })
          ? undefined
          : open,
      emptyMessage: 'No Roles Data to display.',
      setParams: setRoleParams,
      params: roleParams,
      rows: roleRows,
      requiredPermissions: [PermissionAdminModules.role.LIST],
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabType="segmented" tabsConfig={tabConfig} />
      </ContentWrapper>
      {opened && (
        <CreateRole
          refetch={refetch}
          close={() => {
            setRoleEditID('');
            close();
          }}
          opened={opened}
          editId={roleEditID}
        />
      )}
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setRoleDeleteID('');
            setUserDeleteID('');
            deleteClose();
            setDeleteType('');
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this ${deleteType}?`}
          type="warning"
          description="This cannot be undone."
          onCancel={deleteClose}
          onProceed={() => handleDeleteRole(deleteType)}
          proceedLoading={isPending || userDeletePending}
        />
      )}
    </>
  );
}

export default Users;
