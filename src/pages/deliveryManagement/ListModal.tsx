import DynamicTable, { TabConfig } from '@/components/DynamicTable';
import { useGet } from '@/hooks/react-query/react-query';
import { formatIsoDate, formatToPeso } from '@/utils/formatters';
import { ActionIcon, Menu, Modal, Table } from '@mantine/core';
import { IconDotsVertical, IconLicense } from '@tabler/icons-react';
import { useState } from 'react';

interface Props {
  opened: boolean;
  close: () => void;
  id: string;
}
function ListModal({ close, opened, id }: Props) {
  const [params, setParams] = useState({ search: '', limit: '', page: '' });

  const { data, isLoading } = useGet(
    `/admin/transport/${id}/parcel`,
    ['getParcelByTransport'],
    params,
    !!id,
  );

  console.log('tr parcels: ', data);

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
    </Modal>
  );
}

export default ListModal;
