import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import useDashboardSelector from '@/hooks/useDashboardSelector';
import { ActionIcon, Menu, Table } from '@mantine/core';
import { IconDotsVertical, IconPencil, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
// import { useNavigate } from 'react-router';

function BookingHistory() {
  useDashboardSelector('history');
  // const navigate = useNavigate();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });
  const activeRows = []?.map((_, index) => (
    <Table.Tr key={index}>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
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
              leftSection={<IconPencil size={14} />}
              onClick={() => {}}
            >
              View Waybill
            </Menu.Item>
            <Menu.Item
              leftSection={<IconPencil size={14} />}
              onClick={() => {
                open();
              }}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => {}}
            >
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));
  const completedRows = []?.map((_, index) => (
    <Table.Tr key={index}>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
      <Table.Td></Table.Td>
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
              leftSection={<IconPencil size={14} />}
              onClick={() => {}}
            >
              View Waybill
            </Menu.Item>
            <Menu.Item
              leftSection={<IconPencil size={14} />}
              onClick={() => {
                open();
              }}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color="red"
              leftSection={<IconTrash size={14} />}
              onClick={() => {}}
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
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Order No.',
        'Manifest No.',
        'Sender',
        'Receiver',
        'Date',
        'Destination',
        'Payment',
        'Shipping Type',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
        console.log('Search:', value);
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
      emptyMessage: 'No active bookings to display.',
      setParams: setParams,
      params: params,
      rows: activeRows,
    },
    {
      label: 'Completed',
      data: {
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Order No.',
        'Manifest No.',
        'Sender',
        'Receiver',
        'Date',
        'Destination',
        'Payment',
        'Shipping Type',
        'Status',
        'Action',
      ],
      onSearch: (value: any) => {
        console.log('Search:', value);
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
      emptyMessage: 'No completed bookings to display.',
      setParams: setParams,
      params: params,
      rows: completedRows,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
    </ContentWrapper>
  );
}

export default BookingHistory;
