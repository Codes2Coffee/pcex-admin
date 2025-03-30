import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import ParcelDetailsModal from '@/components/transactions/ParcelDetailsModal';
import { useGet } from '@/hooks/react-query/react-query';
import { useParcelDetailsModal } from '@/hooks/useParcelDetailsModal';
import {
  formatIsoDate,
  formatToPeso,
  getDeliveryTypeLabel,
} from '@/utils/formatters';
import { ActionIcon, Menu, Modal, Table } from '@mantine/core';
import { IconDotsVertical, IconEye } from '@tabler/icons-react';
import { useState } from 'react';

interface Props {
  opened: boolean;
  close: () => void;
  id: string;
}
function ListModal({ close, opened, id }: Props) {
  const { showParcelDetailsModal, viewClose, viewId, viewOpened } =
    useParcelDetailsModal();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });

  const { data, isLoading } = useGet(
    `/admin/transport/${id}/parcel`,
    ['getParcelByTransport'],
    params,
    !!id,
  );

  const { data: historyData } = useGet(
    `/admin/transport/${id}/history`,
    ['getDeliveryHistory'],
    undefined,
    !!id,
  );

  console.log('history: ', historyData);

  const rows = data?.map((par: any, index: number) => (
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
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));
  const tabConfig: TabConfig[] = [
    {
      label: 'List',
      data: {
        docs: data,
        totalDocs: data?.length,
        pagingCounter: 0,
        totalPages: 0,
        page: 1,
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
      // onSearch: (value: any) => {
      //   setParams((prev) => ({ ...prev, search: value }));
      // },
      // onSort: (value: any) => {
      //   console.log('Sort:', value);
      // },
      // onFilter: (value: any) => {
      //   console.log('Filter:', value);
      // },
      // onExport: () => {
      //   console.log('Export');
      // },
      emptyMessage: 'No Parcels to display.',
      setParams: setParams,
      params: params,
      rows: rows,
      hidePagination: true,
    },
  ];
  return (
    <Modal onClose={close} opened={opened} size={'xl'}>
      <DynamicTable tabsConfig={tabConfig} />
      {viewOpened && (
        <ParcelDetailsModal
          close={() => {
            viewClose();
          }}
          opened={viewOpened}
          viewId={viewId ?? ''}
        />
      )}
    </Modal>
  );
}

export default ListModal;
