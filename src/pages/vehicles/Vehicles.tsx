import { ActionIcon, Badge, Menu, Table } from '@mantine/core';
import DynamicTable from '../../components/DynamicTable';
import { IconDotsVertical, IconPencil, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ContentWrapper from '../../components/ContentWrapper';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { useDisclosure } from '@mantine/hooks';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';
import useDashboardSelector from '@/hooks/useDashboardSelector';

function Vehicles() {
  useDashboardSelector('vehicles');
  const navigate = useNavigate();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleteId, setDeleteId] = useState('');
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
  });
  const {
    data: vehicles,
    isLoading,
    refetch,
  } = useGet('/admin/vehicle', ['getVehicles'], params);
  const { mutate, isPending } = useDelete(`/admin/vehicle/${deleteId}`);
  console.log('vehicles: ', vehicles);
  //
  const rows = vehicles?.docs?.map((vehicle: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>{vehicle?.name}</Table.Td>
      <Table.Td>{vehicle?.driver}</Table.Td>
      <Table.Td>{vehicle?.type}</Table.Td>
      <Table.Td>
        <Badge color={vehicle?.active ? 'green' : 'red'}>
          {vehicle?.active ? 'Active' : 'Disabled'}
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
            <Menu.Item
              leftSection={<IconPencil size={14} />}
              onClick={() => {
                navigate(`edit?id=${vehicle?._id}`);
              }}
            >
              Edit
            </Menu.Item>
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
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const handleColumnSort = (key: string, direction: 'asc' | 'desc') => {
    console.log(`Sorting by ${key} in ${direction} order`);
  };

  const tabConfig = [
    {
      label: 'Vehicles',
      data: {
        docs: vehicles?.docs || [],
        totalDocs: vehicles?.totalDocs,
        pagingCounter: vehicles?.pagingCounter,
        totalPages: vehicles?.totalPages,
        page: vehicles?.page,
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
          label: 'Status',
          key: 'status',
          sortable: true,
          onSort: handleColumnSort,
        },
        'Action',
      ],
      onSearch: (value: any) => {
        console.log('Search:', value);
        setParams((prev) => ({ ...prev, search: value }));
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
      onAddNew: () => {
        navigate('create');
      },
      emptyMessage: 'No Data to display.',
      setParams: setParams,
      params: params,
      rows: rows,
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
    </>
  );
}

export default Vehicles;
