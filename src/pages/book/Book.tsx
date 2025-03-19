import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { useState } from 'react';
import {
  ActionIcon,
  Button,
  Checkbox,
  Group,
  Menu,
  Table,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconDotsVertical,
  IconEye,
  IconPencil,
  IconTrash,
} from '@tabler/icons-react';
import CreateBooking from './create/Create';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { useDelete, useGet } from '@/hooks/react-query/react-query';
import {
  formatIsoDate,
  formatToPeso,
  getDeliveryTypeLabel,
} from '@/utils/formatters';
import { DynamicModal } from '@/components/DynamicModal';
import { errorNotification, successNotification } from '@/helpers/notification';
import Load from './Load';
import ParcelDetailsModal from '@/components/transactions/ParcelDetailsModal';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';

function Book() {
  useDashboardSelector('create-parcel');
  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();
  const [params, setParams] = useState({
    search: '',
    limit: '',
    page: '',
    'filter.status': `$eq:3`,
  });
  const [opened, { open, close }] = useDisclosure(false);
  const [edit, setEdit] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [selectedParcels, setSelectedParcels] = useState<string[]>([]);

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
  const [loadOpened, { open: loadOpen, close: loadClose }] = useDisclosure();

  const checkUnique = (selectedIds: string[], data: any[], key: string) => {
    const selectedParcels = data.filter((item) =>
      selectedIds.includes(item._id),
    );

    const uniqueData = new Set(selectedParcels.map((item) => item[key]));

    return uniqueData.size === 1;
  };

  const rows = data?.docs?.map((par: any, index: number) => (
    <Table.Tr key={index}>
      <Table.Td>
        <Checkbox
          label=""
          color="phBlue.9"
          checked={selectedParcels.includes(par._id)}
          onChange={() => {
            if (selectedParcels.includes(par._id)) {
              setSelectedParcels((prev) => prev.filter((id) => id !== par._id));
            } else {
              setSelectedParcels((prev) => [...prev, par._id]);
            }
          }}
        />
      </Table.Td>
      <Table.Td>{par?.tracking_number ?? 'N/A'}</Table.Td>
      <Table.Td>{par?.sender ?? ''}</Table.Td>
      <Table.Td>{par?.receiver ? par?.receiver : 'N/A'}</Table.Td>
      <Table.Td>{formatToPeso(par?.shipping?.total)}</Table.Td>
      <Table.Td>{formatIsoDate(par?.created_at)}</Table.Td>
      <Table.Td>{par?.destination_hub ?? 'N/A'}</Table.Td>
      <Table.Td>{getDeliveryTypeLabel(par?.delivery_type ?? '')}</Table.Td>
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
              leftSection={<IconEye size={14} />}
              onClick={() => {
                showParcelDetailsModal(par._id);
              }}
            >
              View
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
  const tabConfig: TabConfig[] = [
    {
      label: 'Create Parcel',
      data: {
        docs: data?.docs || [],
        totalDocs: data?.totalDocs,
        pagingCounter: data?.pagingCounter,
        totalPages: data?.totalPages,
        page: data?.page,
      },
      loading: isLoading,
      columns: [
        <Checkbox
          label=""
          color="phBlue.9"
          checked={selectedParcels.length > 0}
          indeterminate={
            selectedParcels.length < data?.docs?.length &&
            selectedParcels.length > 0
          }
          onChange={() => {
            if (selectedParcels.length > 0) {
              setSelectedParcels([]);
            } else {
              setSelectedParcels(data?.docs?.map((par: any) => par._id));
            }
          }}
        />,
        'Tracking No.',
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
      addLabel: 'Add',
      emptyMessage: 'No parcels to display.',
      setParams: setParams,
      params: params,
      rows: rows,
      topElements: (
        <Group justify="flex-end">
          <Button
            color="green"
            onClick={() => {
              const isUnique = checkUnique(
                selectedParcels,
                data?.docs,
                'destination',
              );
              console.log(isUnique);
              loadOpen();
            }}
          >
            {selectedParcels.length > 0 ? 'Assign' : 'Create Transport'}
          </Button>
        </Group>
      ),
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
      {loadOpened && (
        <Load
          refetch={refetch}
          close={loadClose}
          opened={loadOpened}
          parcels={selectedParcels}
        />
      )}
      {viewOpened && (
        <ParcelDetailsModal
          close={() => {
            viewClose();
          }}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
    </ContentWrapper>
  );
}

export default Book;
