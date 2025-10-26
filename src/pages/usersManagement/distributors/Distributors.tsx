import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import DynamicTable, { TabConfig } from '../../../components/DynamicTable';
import {
  // IconCircleOff,
  IconDotsVertical,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ContentWrapper from '../../../components/ContentWrapper';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { formatIsoDate, getAccountTypeLabel } from '@/utils/formatters';
import { useDisclosure } from '@mantine/hooks';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';
import { hasPermission } from '@/utils/permission';
import { useAuth } from '@/components/AuthProvider';
import { PermissionAdminModules } from '@/constants/permissions';
import Can from '@/components/Can';

function Distributors() {
  const navigate = useNavigate();
  const { permissions, currentUser } = useAuth();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleteId, setDeleteId] = useState('');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const {
    data: hubs,
    isLoading,
    refetch,
  } = useGet('/admin/hub', ['getHubs'], params);
  const { mutate, isPending } = useDelete(`/admin/hub/${deleteId}`);
  //
  const rows = hubs?.docs?.map((hub: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{hub?.name}</Table.Td>
      <Table.Td>{getAccountTypeLabel(hub?.type)}</Table.Td>
      <Table.Td>
        {hub.last_log_in ? formatIsoDate(hub?.last_log_in) : '-'}
      </Table.Td>
      <Table.Td>
        <Badge color={hub?.active ? 'green' : 'red'}>
          {hub?.active ? 'Active' : 'Disabled'}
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
            <Can I={PermissionAdminModules.hub.UPDATE}>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit?id=${hub?._id}`);
                }}
              >
                Edit
              </Menu.Item>
            </Can>
            <Can I={PermissionAdminModules.hub.DELETE}>
              <>
                <Menu.Label>Danger zone</Menu.Label>
                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size={14} />}
                  onClick={() => {
                    setDeleteId(hub?._id);
                    open();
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
      label: 'Hubs',
      data: {
        docs: hubs?.docs || [],
        totalDocs: hubs?.totalDocs,
        pagingCounter: hubs?.pagingCounter,
        totalPages: hubs?.totalPages,
        page: hubs?.page,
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
          label: 'Account Type',
          key: 'accountType',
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
          I: PermissionAdminModules.hub.CREATE,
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
      {opened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            close();
          }}
          opened={opened}
          title={`Are you sure you want to delete this hub?`}
          type="warning"
          description="This cannot be undone."
          onCancel={() => {
            setDeleteId('');
            close();
          }}
          onProceed={() => {
            mutate(
              {},
              {
                onSuccess: () => {
                  successNotification('Successfully deleted hub.');
                  refetch();
                  close();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting hub. Please try again.',
                  );
                },
              },
            );
          }}
          proceedLoading={isPending}
        />
      )}
    </>
  );
}

export default Distributors;
