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
import CreateType from './CreateType';
import { formatIsoDate } from '@/utils/formatters';
import { getVehicleStatusDisplay } from '@/utils';
import { useAuth } from '@/components/AuthProvider';
import { PermissionAdminModules } from '@/constants/permissions';
import { hasPermission } from '@/utils/permission';
import Can from '@/components/Can';
import VehicleDetails from './VehicleDetails';

function Vehicles() {
  useDashboardSelector('vehicles');
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
  const [typeOpened, { open: typeOpen, close: typeClose }] =
    useDisclosure(false);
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
    data: vehicles,
    isLoading,
    refetch,
    isRefetching,
  } = useGet('/admin/vehicle', ['getVehicles'], params);
  const { mutate, isPending } = useDelete(`/admin/vehicle/${deleteId}`);
  console.log('vehicles: ', vehicles);
  const {
    data: vehicleTypes,
    isLoading: typesLoading,
    isRefetching: typesRefetching,
    refetch: typeRefetch,
  } = useGet('/admin/vehicle/types', ['getVehicleTypes']);
  //
  const rows = vehicles?.docs?.map((vehicle: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{vehicle?.name}</Table.Td>
      <Table.Td>{vehicle?.driver}</Table.Td>
      <Table.Td>{vehicle?.type}</Table.Td>
      <Table.Td>{vehicle?.owner ?? 'PCEx'}</Table.Td>
      <Table.Td>{formatIsoDate(vehicle?.created_at)}</Table.Td>
      <Table.Td>
        <Badge color={getVehicleStatusDisplay(vehicle.status).color}>
          {getVehicleStatusDisplay(vehicle.status).label}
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
            <Can I={PermissionAdminModules.vehicle.DETAILS}>
              <Menu.Item
                leftSection={<IconEye size={14} />}
                onClick={() => {
                  setId(vehicle?._id);
                  detailsOpen();
                }}
              >
                View Details
              </Menu.Item>
            </Can>
            <Can I={PermissionAdminModules.vehicle.UPDATE}>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                onClick={() => {
                  navigate(`edit?id=${vehicle?._id}`);
                }}
              >
                Update
              </Menu.Item>
            </Can>
            <Can I={PermissionAdminModules.vehicle.DELETE}>
              <>
                <Menu.Label>Danger zone</Menu.Label>

                <Menu.Item
                  color="red"
                  leftSection={<IconTrash size={14} />}
                  onClick={() => {
                    setDeleteId(vehicle?._id);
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

  const typeRows = vehicleTypes?.map((data: any) => (
    <Table.Tr key={data?._id}>
      <Table.Td>{data?.name || ''}</Table.Td>
      <Table.Td></Table.Td>
      <Table.Td>
        <Menu>
          <Menu.Target>
            <ActionIcon variant="subtle" color="dark">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            <Menu.Item leftSection={<IconPencil size={14} />}>Edit</Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>

            <Menu.Item color="red" leftSection={<IconTrash size={14} />}>
              Delete
            </Menu.Item>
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
      label: 'Vehicles',
      data: {
        docs: vehicles?.docs || [],
        totalDocs: vehicles?.totalDocs,
        pagingCounter: vehicles?.pagingCounter,
        totalPages: vehicles?.totalPages,
        page: vehicles?.page,
      },
      loading: isLoading || isRefetching,
      columns: [
        {
          label: 'Name',
          key: 'name',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Driver',
          key: 'driver',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Type',
          key: 'type',
          sortable: true,
          onSort: handleColumnSort,
        },
        {
          label: 'Owner',
          key: 'owner',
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
          I: PermissionAdminModules.vehicle.CREATE,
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
    {
      label: 'Types',
      data: {
        docs: vehicleTypes || [],
      },
      loading: typesLoading || typesRefetching,
      columns: ['Name', '', 'Action'],

      onAddNew: () => {
        typeOpen();
      },
      emptyMessage: 'No Data to display.',
      rows: typeRows,
      hidePagination: true,
    },
  ];
  return (
    <>
      <ContentWrapper>
        <DynamicTable tabType="segmented" tabsConfig={tabConfig} />
      </ContentWrapper>
      {opened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            close();
          }}
          opened={opened}
          title={`Are you sure you want to delete this vehicle?`}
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
                  successNotification('Successfully deleted vehicle.');
                  refetch();
                  close();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting vehicle. Please try again.',
                  );
                },
              },
            );
          }}
          proceedLoading={isPending}
        />
      )}
      {typeOpened && (
        <CreateType
          onClose={() => {
            typeClose();
          }}
          refetch={typeRefetch}
          opened={typeOpened}
        />
      )}
      {detailsOpened && (
        <VehicleDetails id={id} onClose={detailsClose} opened={detailsOpened} />
      )}
    </>
  );
}

export default Vehicles;
