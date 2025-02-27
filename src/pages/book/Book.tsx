import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import { useState } from 'react';
import { ActionIcon, Menu, Table } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconDotsVertical,
  IconLicense,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import CreateBooking from './create/Create';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import { formatIsoDate, formatToPeso } from '@/utils/formatters';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';

function Book() {
  useDashboardSelector('book');
  const [params, setParams] = useState({ search: '', limit: '', page: '' });
  const [opened, { open, close }] = useDisclosure(false);
  const [edit, setEdit] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const { data, isLoading, refetch } = useGet(
    '/admin/parcel',
    ['getBookingParcels'],
    params,
  );
  const { mutate: deleteMutate, isPending: deletePending } = useDelete(
    `/admin/parcel/${deleteId}`,
  );

  const [deleteOpened, { open: deleteOpen, close: deleteClose }] =
    useDisclosure();

  const rows = data?.docs?.map((par: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>
        {par?.sender?.first_name} {par?.sender?.middle_name}{' '}
        {par?.sender?.last_name}
      </Table.Td>
      <Table.Td>
        {par?.receiver
          ? par?.receiver?.first_name +
            ' ' +
            par?.receiver?.middle_name +
            ' ' +
            par?.receiver?.last_name
          : 'N/A'}
      </Table.Td>
      <Table.Td>{formatToPeso(par?.shipping?.total)}</Table.Td>
      <Table.Td>{formatIsoDate(par?.created_at)}</Table.Td>
      <Table.Td>N/A</Table.Td>
      <Table.Td>N/A</Table.Td>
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
              leftSection={<IconLicense size={14} />}
              onClick={() => {}}
            >
              View Waybill
            </Menu.Item>
            <Menu.Item
              leftSection={<IconPencil size={14} />}
              onClick={() => {
                open();
                setEdit(par?._id);
              }}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => {
                setDeleteId(par?._id);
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
      label: 'Book',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading,
      columns: [
        'Sender',
        'Receiver',
        'Total',
        'Date',
        'Destination',
        'Shipping Type',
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
      onAddNew: open,
      emptyMessage: 'No bookings to display.',
      setParams: setParams,
      params: params,
      rows: rows,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
      <CreateBooking
        refetch={refetch}
        close={() => {
          setEdit('');
          close();
        }}
        edit={edit}
        opened={opened}
      />
      {deleteOpened && (
        <DynamicModal
          onClose={() => {
            setDeleteId('');
            deleteClose();
          }}
          opened={deleteOpened}
          title={`Are you sure you want to delete this parcel?`}
          type="warning"
          description="This cannot be undone."
          onCancel={() => {
            setDeleteId('');
            deleteClose();
          }}
          onProceed={() => {
            deleteMutate(
              {},
              {
                onSuccess: () => {
                  successNotification('Successfully deleted parcel.');
                  refetch();
                  deleteClose();
                },
                onError: () => {
                  errorNotification(
                    'Something went wrong while deleting parcel. Please try again.',
                  );
                },
              },
            );
          }}
          proceedLoading={deletePending}
        />
      )}
    </ContentWrapper>
  );
}

export default Book;
