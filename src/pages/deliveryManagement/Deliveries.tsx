import ContentWrapper from '@/components/ContentWrapper';
import DynamicTable from '@/components/DynamicTable';
import { ActionIcon, Menu, Table } from '@mantine/core';
import { IconCancel, IconDotsVertical, IconPencil } from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

function Deliveries() {
  const navigate = useNavigate();
  const [params, setParams] = useState({ search: '', limit: '', page: '' });

  const rows = []?.map((_, index) => (
    <Table.Tr key={index}>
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
              onClick={() => {
                navigate('edit');
              }}
            >
              Edit
            </Menu.Item>
            <Menu.Label>Danger zone</Menu.Label>

            <Menu.Item
              color="red"
              leftSection={<IconCancel size={14} />}
              onClick={() => {}}
            >
              Cancel
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  ));

  const tabConfig = [
    {
      label: 'Distributors',
      data: {
        docs: [],
        totalDocs: 0,
        pagingCounter: 0,
        totalPages: 1,
        page: 1,
      },
      loading: false,
      columns: [
        'Order ID',
        'Driver',
        'Sender',
        'Receiver',
        'Date',
        'Destination',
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
      onAddNew: () => {
        navigate('create');
      },
      emptyMessage: 'No Deliveries to display.',
      setParams: setParams,
      params: params,
      rows: rows,
    },
  ];
  return (
    <ContentWrapper>
      <DynamicTable tabsConfig={tabConfig} />
    </ContentWrapper>
  );
}

export default Deliveries;
