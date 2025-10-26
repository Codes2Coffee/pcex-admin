import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import DynamicTable, { TabConfig } from '../../components/DynamicTable';
import {
  IconDotsVertical,
  IconEye,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ContentWrapper from '../../components/ContentWrapper';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { useDisclosure } from '@mantine/hooks';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { formatIsoDate } from '@/utils/formatters';
import { useAuth } from '@/components/AuthProvider';
import { hasPermission } from '@/utils/permission';
import { PermissionAdminModules } from '@/constants/permissions';
import Can from '@/components/Can';
import DriverDetails from './DriverDetails';

function Drivers() {
  useDashboardSelector('drivers');
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleteId, setDeleteId] = useState('');
  const [detailsOpened, { open: detailsOpen, close: detailsClose }] =
    useDisclosure(false);
  const [id, setId] = useState<string>('');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: 1,
  });
  const {
    data: drivers,
    isLoading,
    refetch,
  } = useGet('/admin/driver', ['getDrivers'], params);
  const { mutate, isPending } = useDelete(`/admin/driver/${deleteId}`);
  console.log('drivers: ', drivers);
  //
  const rows = drivers?.docs?.map((driver: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{`${driver?.firstname} ${driver?.middlename ?? ''} ${driver?.lastname}`}</Table.Td>
      <Table.Td>{driver?.email}</Table.Td>
      <Table.Td>{driver?.contact_number}</Table.Td>
      <Table.Td>{formatIsoDate(driver?.created_at)}</Table.Td>
      <Table.Td>
        <Badge color={driver?.status === 1 ? 'green' : 'red'}>
          {driver?.status === 1 ? 'Active' : 'Disabled'}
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
            <Can I={PermissionAdminModules.driver.UPDATE}>
              <Menu.Item
                leftSection={<IconEye size={14} />}
                onClick={() => {
                  setId(driver?._id);
                  detailsOpen();
                }}
              >
                View Details
              </Menu.Item>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit?id=${driver?._id}`);
                }}
              >
                Edit
              </Menu.Item>
            </Can>
            <Can I={PermissionAdminModules.driver.DELETE}>
              <>
                <Menu.Label>Danger zone</Menu.Label>

                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size={14} />}
                  onClick={() => {
                    setDeleteId(driver?._id);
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
      label: 'Drivers',
      data: {
        docs: drivers?.docs || [],
        totalDocs: drivers?.totalDocs,
        pagingCounter: drivers?.pagingCounter,
        totalPages: drivers?.totalPages,
        page: drivers?.page,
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
          label: 'Contact Number',
          key: 'contactNumber',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Date',
          key: 'date',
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
          I: PermissionAdminModules.driver.CREATE,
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
          title={`Are you sure you want to delete this driver?`}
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
                  successNotification('Successfully deleted driver.');
                  refetch();
                  close();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting driver. Please try again.',
                  );
                },
              },
            );
          }}
          proceedLoading={isPending}
        />
      )}
      {detailsOpened && (
        <DriverDetails id={id} onClose={detailsClose} opened={detailsOpened} />
      )}
    </>
  );
}

export default Drivers;
