import { useAuth } from '@/components/AuthProvider';
import Can from '@/components/Can';
import ContentWrapper from '@/components/ContentWrapper';
import { DynamicModal } from '@/components/DynamicModal';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { PermissionAdminModules } from '@/constants/permissions';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { formatIsoDate } from '@/utils/formatters';
import { hasPermission } from '@/utils/permission';
import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  // IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

function HubUsers() {
  const navigate = useNavigate();
  const { currentUser, permissions } = useAuth();
  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure(false);
  const [deleteId, setDeleteId] = useState('');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const { data, isLoading, refetch } = useGet(
    '/admin/hub-user',
    ['getHubUsers'],
    params,
  );
  const { mutate: mutateDelete, isPending: deletePending } = useDelete(
    `/admin/hub-user/${deleteId}`,
  );
  console.log('hubusers: ', data);

  const rows = data?.docs?.map((user: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{user?.name ?? '-'}</Table.Td>

      <Table.Td>{user?.email ?? '-'}</Table.Td>
      <Table.Td>{user?.hub_name ?? '-'}</Table.Td>
      <Table.Td>
        {user.last_log_in ? formatIsoDate(user?.last_log_in) : '-'}
      </Table.Td>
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
            <Menu.Label>Actions</Menu.Label>
            <Can I={PermissionAdminModules.hubUser.UPDATE}>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit?id=${user?._id}`);
                }}
              >
                Edit
              </Menu.Item>
            </Can>
            <Can I={PermissionAdminModules.hubUser.DELETE}>
              <>
                <Menu.Label>Danger zone</Menu.Label>
                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size={14} />}
                  onClick={() => {
                    setDeleteId(user?._id);
                    deleteOpen();
                  }}
                >
                  Delete
                </Menu.Item>
              </>
            </Can>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  const tabConfig: TabConfig[] = [
    {
      label: 'Users',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading,
      columns: [
        {
          label: 'Name',
          key: 'name',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Email',
          key: 'email',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Hub',
          key: 'hub',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Last Log in',
          key: 'lastLogin',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Status',
          key: 'status',
          sortable: true,
          onSort: handleColumnSort,
        },
        'Action',
      ],
      onSearch: (value: any) => {
        console.log('Search:', value);
        setParams((prev) => ({ ...prev, search: value, page: 1 }));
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
          I: PermissionAdminModules.hubUser.CREATE,
          permissions: permissions,
        })
          ? undefined
          : () => {
              navigate('create');
            },
      emptyMessage: 'No Data to display.',
      setParams: setParams,
      params: params,
      rows: rows,
      scrollable: true,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabsConfig={tabConfig} />
      </ContentWrapper>
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            deleteClose();
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this hub user?`}
          type="warning"
          description="This cannot be undone."
          onCancel={deleteClose}
          onProceed={() => {
            mutateDelete(
              {},
              {
                onSuccess: () => {
                  successNotification('Successfully deleted hub user.');
                  refetch();
                  deleteClose();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting hub user.',
                  );
                },
              },
            );
          }}
          proceedLoading={deletePending}
        />
      )}
    </>
  );
}

export default HubUsers;
