import ContentWrapper from '@/components/ContentWrapper';
import { DynamicModal } from '@/components/DynamicModal';
import DynamicTable from '@/components/DynamicTable';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { formatIsoDate } from '@/utils/formatters';
import { ActionIcon, Menu, Table } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconCancel,
  IconDotsVertical,
  IconFileDescription,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ListModal from './ListModal';

function Deliveries() {
  useDashboardSelector('deliveries');
  const navigate = useNavigate();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });
  const [deleteId, setDeleteId] = useState('');
  const [viewId, setViewId] = useState('');
  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure();
  const [viewOpened, { open: viewOpen, close: viewClose }] = useDisclosure();

  const { data, isLoading, refetch } = useGet(
    '/admin/transport',
    ['getAllTransports'],
    params,
  );

  const { mutate, isPending } = useDelete(`/admin/transport/${deleteId}`);

  console.log('trnas', data);

  const rows = data?.docs?.map((val: any, index: any) => (
    <Table.Tr key={index}>
      <Table.Td>{val?.ref}</Table.Td>
      <Table.Td>{val?.driver_name ?? 'N/A'}</Table.Td>
      <Table.Td>{val?.origin_name ?? ''}</Table.Td>
      <Table.Td>{val?.destination_name ?? ''}</Table.Td>
      <Table.Td>{val?.vehicle ?? 'N/A'}</Table.Td>
      <Table.Td>
        {val?.createdAt ? formatIsoDate(val?.createdAt) : 'N/A'}
      </Table.Td>
      <Table.Td>{val?.status ?? 'N/A'}</Table.Td>
      <Table.Td>
        <Menu>
          <Menu.Target>
            <ActionIcon variant="subtle">
              <IconDotsVertical />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Actions</Menu.Label>
            <Menu.Item
              leftSection={<IconFileDescription size={14} />}
              onClick={() => {
                setViewId(val?._id);
                viewOpen();
              }}
            >
              View List
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>

            <Menu.Item
              color="orange"
              leftSection={<IconCancel size={14} />}
              onClick={() => {}}
            >
              Cancel
            </Menu.Item>
            <Menu.Item
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => {
                setDeleteId(val?._id);
                deleteOpen();
              }}
            >
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const tabConfig = [
    {
      label: 'Active',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading,
      columns: [
        'Ref No.',
        'Driver',
        'Origin',
        'Destination',
        'Vehicle',
        'Date',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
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
        navigate('/book');
      },
      emptyMessage: 'No Deliveries to display.',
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
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            deleteClose();
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this delivery?`}
          type="warning"
          description="This cannot be undone."
          onCancel={() => {
            setDeleteId('');
            deleteClose();
          }}
          onProceed={() => {
            mutate(
              {},
              {
                onSuccess: () => {
                  successNotification('Successfully deleted delivery.');
                  refetch();
                  deleteClose();
                },
                onError: (e: any) => {
                  errorNotification(
                    `Something went wrong while deleting delivery. Please try again. ${e?.code ?? ''}`,
                  );
                },
              },
            );
          }}
          proceedLoading={isPending}
        />
      )}
      {viewOpened && (
        <ListModal close={viewClose} id={viewId} opened={viewOpened} />
      )}
    </>
  );
}

export default Deliveries;
